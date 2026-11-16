---
title: 'A type-safe, self-documenting API with Hono'
seoTitle: 'Type-safe, self-documenting REST API with Hono, Zod and OpenAPI'
description: 'How I structure a Hono API so one route definition gives you request validation, TypeScript types and interactive docs, with structured logging, auth and error handling wired in once.'
pubDate: 'Oct 14 2026'
heroImage: '../../assets/hono-api-cover.png'
heroImageAlt: 'One route definition feeding validation, types and API docs'
tags: ['backend', 'typescript', 'hono', 'api-design']
takeaways:
  - 'Define each route once with Zod schemas and get validation, TypeScript types and OpenAPI docs from the same source.'
  - 'Wire logging, auth and error handling in a single app factory so every route inherits them.'
  - 'Hono feels familiar if you know Express, but it is built on Web standard Request and Response, so Express middleware does not plug straight in.'
draft: true
---

I run a production backend for a mobile app on Hono. When people ask why not Express, the honest answer is that I was tired of keeping three things in sync by hand: the validation code, the TypeScript types and the API docs. In this setup they all come from one place.

This post shows the structure. The example is a small notes API I wrote for the article, not code from any employer, but the layout is the one I use in practice.

## Express-shaped, but not Express

If you know Express, Hono will feel familiar. You still have `app.use`, path routing and a middleware chain.

It is not a drop-in replacement, though. Hono is built on the Web standard `Request` and `Response`, so Express middleware that expects `req` and `res` objects does not plug in. You get a Node adapter (`@hono/node-server`) and a Bun-friendly runtime, and you trade some of Express's middleware ecosystem for types that actually flow through your handlers.

For me that trade was easy.

You are not locked out of the ecosystem, though. For the common jobs Hono ships its own equivalents: `hono/cors` for `cors()`, `hono/secure-headers` for `helmet()`, `hono/logger` or a pino adapter for `morgan`. For anything else you can write a small wrapper that adapts a `(req, res, next)` middleware to Hono's `(c, next)`, but test it carefully, because it only works when the middleware does not lean on Node-specific behaviour. Where a Hono-native alternative exists, I use it.

## One route definition, three outputs

The key piece is `@hono/zod-openapi`. You describe a route with a schema, and that single description drives validation, types and docs:

```ts
import { createRoute, z } from '@hono/zod-openapi';

const NoteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  body: z.string(),
});

export const getNote = createRoute({
  method: 'get',
  path: '/notes/{id}',
  tags: ['notes'],
  request: {
    params: z.object({ id: z.string().uuid() }),
  },
  responses: {
    200: {
      description: 'The note',
      content: { 'application/json': { schema: NoteSchema } },
    },
    404: {
      description: 'Note not found',
      content: { 'application/json': { schema: z.object({ message: z.string() }) } },
    },
  },
});
```

The handler is then typed from that route:

```ts
import type { RouteHandler } from '@hono/zod-openapi';

export const getNoteHandler: RouteHandler<typeof getNote> = async (c) => {
  const { id } = c.req.valid('param'); // already validated and typed
  const note = await findNote(id);
  if (!note) return c.json({ message: 'Not found' }, 404);
  return c.json(note, 200);
};
```

If I return a shape that does not match the declared 200 response, TypeScript complains. If I change the schema, the handler, the validation and the docs all change together.

## Three files per feature

Each feature folder has the same three files, which keeps a growing API easy to navigate:

```
routes/notes/
  notes.routes.ts     // createRoute definitions (the contract)
  notes.handlers.ts   // the typed handlers (the logic)
  notes.index.ts      // wires routes to handlers
```

The index file is tiny:

```ts
const notesRouter = createRouter()
  .openapi(routes.getNote, handlers.getNoteHandler);

export default notesRouter;
```

The main app then mounts every router. Adding a feature means adding a folder and one line.

## Docs come for free

Because every route is declared with a schema, the OpenAPI document is generated, not written:

```ts
app.doc('/doc', {
  openapi: '3.0.0',
  info: { title: 'Notes API', version: '1.0.0' },
});

app.get('/', Scalar({ url: '/doc' }));
```

I use Scalar for the reference UI. Open the root URL and you get an interactive page where you can read each endpoint and call it. Mobile and web teammates stop asking me what a response looks like.

## One app factory for the boring parts

Logging, auth and error handling live in a single factory so no route can forget them:

```ts
export default function createApp() {
  const app = new OpenAPIHono({ defaultHook });

  app.use(pinoLogger({ pino: logger, http: { reqId: () => crypto.randomUUID() } }));
  app.use('/v1/*', bearerAuth({ verifyToken }));
  app.notFound(notFound);
  app.onError(onError);

  return app;
}
```

A few choices here are worth copying:

- **A request ID on every log line.** When something fails in production, one ID ties the request log to the error.
- **Redaction in the logger.** Configure `redact` so `authorization` headers, cookies and fields like `password` or `token` never reach your logs.
- **Pretty logs locally, JSON in production.** Same logger, different transport by environment.
- **Auth as middleware on a path prefix.** Everything under `/v1/*` needs a valid token. Health checks and the docs sit outside it.

## Validation errors that look the same everywhere

The `defaultHook` runs when validation fails. I use it to return one consistent shape and a 422 for every route:

```ts
const defaultHook = (result, c) => {
  if (!result.success) {
    return c.json({ success: false, error: result.error }, 422);
  }
};
```

Clients only have to handle one error format.

## Be careful what your error handler reveals

My error handler treats expected HTTP exceptions (a 401, a 404) as normal and only reports server errors to the error tracker. It also hides stack traces in production:

```ts
app.onError((err, c) => {
  if (err instanceof HTTPException) return err.getResponse();
  captureException(err);
  return c.json(
    { message: err.message, stack: isProd ? undefined : err.stack },
    500,
  );
});
```

Two lessons from running this live. First, do not page yourself over expected 4xx responses. Second, never send raw database errors to clients, since they can contain hosts or credentials. My readiness check logs a sanitized message and returns a generic one.

## Health checks that mean something

Separate liveness from readiness. Liveness says the process is up. Readiness checks the database:

```ts
app.get('/health', (c) => c.json({ status: 'ok' }));
app.get('/ready', async (c) => {
  try {
    await db.execute(sql`SELECT 1`);
    return c.json({ status: 'ready' });
  } catch {
    return c.json({ status: 'not_ready' }, 503);
  }
});
```

Your platform can then stop sending traffic to an instance that cannot reach its database, instead of restarting one that is merely waiting.

## What I would tell you before you switch

- The type safety is real, but it takes some setup. The first route is slower than an Express one. The twentieth is faster.
- Keep schemas in one place and reuse them for database types where you can. I use Drizzle for the database layer.
- Write the contract first. The `routes.ts` file is where API design conversations should happen.

If a wrong response shape can compile, it will eventually ship. Make the types and the docs come from the same definition, and a whole class of mismatches stops being possible.

For the kind of system this runs, read [Zero-downtime subscription migration: WooCommerce to Stripe](/blog/zero-downtime-billing-migrations/).
