---
title: 'A production Dockerfile for SvelteKit'
seoTitle: 'SvelteKit Dockerfile: multi-stage build, non-root user, Cloud Run ready'
description: 'A multi-stage Dockerfile for SvelteKit with adapter-node: separate dependency and build stages, a non-root runtime user, and the environment settings Cloud Run expects.'
pubDate: 'Feb 24 2027'
heroImage: '../../assets/dockerfile-cover.png'
heroImageAlt: 'Stacked build stages producing a small runtime image'
tags: ['docker', 'sveltekit', 'devops', 'cloud-run']
takeaways:
  - 'Separate dependency, build and runtime stages so the final image only carries what it needs to run.'
  - 'Run the app as a non-root user and bind to 0.0.0.0 on the port Cloud Run provides.'
  - 'Set the adapter-node environment variables, such as body size limit and forwarded-address headers, deliberately instead of relying on defaults.'
draft: true
---

A SvelteKit app does not need a clever Dockerfile. It needs a careful one. This is the multi-stage file I use for apps that run on Cloud Run with `adapter-node`, and the reasoning behind each part.

## The shape

Four stages:

1. **base**: the OS packages and package manager.
2. **prod-deps**: production dependencies only.
3. **build**: full dependencies, then the production build.
4. **final**: a runtime that copies in only the built output and production modules.

The point is that your final image never contains your dev dependencies, your source tree or your build tooling.

## Base stage

```dockerfile
FROM node:22-alpine AS base

# Needed by some native modules on Alpine
RUN apk add --no-cache libc6-compat

# Enable corepack so the pinned pnpm version is used
RUN npm install -g corepack@latest && corepack enable && corepack prepare pnpm@10 --activate

COPY . /app
WORKDIR /app
```

Alpine keeps the image small. If your app needs system packages (mine installs Chromium for PDF generation), install them here once and every later stage inherits them.

## Production dependencies

```dockerfile
FROM base AS prod-deps
ENV CI=true
RUN pnpm install --prod --frozen-lockfile
```

`--frozen-lockfile` makes the build fail if the lockfile and `package.json` disagree. That is what you want in CI: the image installs exactly what you tested.

## The build stage

```dockerfile
FROM base AS build
ENV CI=true
ENV NODE_OPTIONS=--max-old-space-size=4096
RUN pnpm install --frozen-lockfile
RUN pnpm run build
```

The extra memory flag helps larger SvelteKit builds that run out of heap on small CI machines. Raise it only if you hit that problem.

## The runtime stage

This is where most of the care goes:

```dockerfile
FROM base

# Do not run production as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 sveltekit
USER sveltekit

COPY --from=prod-deps --chown=sveltekit:nodejs /app/node_modules /app/node_modules
COPY --from=build --chown=sveltekit:nodejs /app/build /app/build
COPY --from=build --chown=sveltekit:nodejs /app/package.json ./package.json

ENV NODE_ENV=production
ARG PORT=8080
ENV HOST=0.0.0.0
ENV PORT=${PORT}
EXPOSE $PORT

CMD ["node", "build"]
```

Four things to notice.

**Non-root user.** If something in the app is compromised, the attacker is a limited system user, not root. It costs three lines.

**Copy only what runs.** The runtime gets `node_modules` from the prod-deps stage and `build` from the build stage. No source, no dev tooling.

**`HOST=0.0.0.0` and `PORT`.** Cloud Run sends traffic to the port in the `PORT` variable and expects your server to listen on all interfaces. A server bound to `localhost` starts fine and then fails every health check, which is a confusing way to lose an hour.

**`CMD` runs Node directly.** `adapter-node` outputs a plain Node server in `build/`. You do not need a package manager to start it.

## Adapter-node settings worth setting on purpose

`adapter-node` reads a handful of environment variables. Two matter on Cloud Run:

```dockerfile
ENV BODY_SIZE_LIMIT=52428800
ENV ADDRESS_HEADER=X-Forwarded-For
ENV XFF_DEPTH=1
```

- **`BODY_SIZE_LIMIT`** defaults to a small value, so a multipart upload can fail with a confusing error. I raised it to 50 MB for file attachments. Set it to what your forms need, and no higher.
- **`ADDRESS_HEADER` and `XFF_DEPTH`** tell SvelteKit how to find the real client address behind Cloud Run's proxy. Without them, `event.getClientAddress()` returns the proxy, which breaks rate limiting and audit logs. `XFF_DEPTH=1` means one trusted proxy hop.

Do not set `XFF_DEPTH` higher than the proxies you actually trust, or a client can spoof its own address.

## Secrets and the build

Keep secrets out of the image layers. I use an encrypted environment file in the repo and pass only its decryption key, as a build argument, so the app can read its configuration at build and run time. Whatever mechanism you pick, check that no plain-text secret ends up in a layer, since anyone with the image can inspect its history.

If you need a decryption key in the final image to start the app, treat that image as sensitive and restrict who can pull it from the registry.

## Order your layers for caching

Docker caches layers from the top. The order here already helps: the dependency stage only rebuilds when the lockfile changes. If your builds feel slow, copy only `package.json` and the lockfile before installing, then copy the rest of the source. Mine copies everything up front for simplicity, which is a trade-off I accept for small projects.

## A short checklist

- Multi-stage, with prod dependencies separate from the build.
- `--frozen-lockfile` on every install.
- Non-root user in the final image.
- `HOST=0.0.0.0` and the platform's `PORT`.
- Body size limit and forwarded-address settings set on purpose.
- No plain-text secrets in any layer.

None of this is exciting, and that is the goal. A boring container is a container you stop thinking about.

This image is what the pipeline in [Deploy SvelteKit to Cloud Run with GitHub Actions and no stored keys](/blog/sveltekit-cloud-run-github-actions/) builds and ships on every push.
