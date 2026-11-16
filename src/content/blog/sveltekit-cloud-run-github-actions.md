---
title: 'Deploy SvelteKit to Cloud Run with GitHub Actions and no stored keys'
seoTitle: 'SvelteKit CI/CD to Google Cloud Run with GitHub Actions and Workload Identity Federation'
description: 'A push-to-deploy pipeline for SvelteKit: GitHub Actions builds a container, pushes it to Artifact Registry and deploys to Cloud Run, authenticating with Workload Identity Federation instead of a service account key.'
pubDate: 'Oct 28 2026'
heroImage: '../../assets/cloud-run-pipeline-cover.png'
heroImageAlt: 'A push from GitHub flowing through build and registry to Cloud Run'
tags: ['devops', 'ci-cd', 'sveltekit', 'google-cloud']
takeaways:
  - 'A push to main can build a container, push it to Artifact Registry and deploy to Cloud Run with one short workflow.'
  - 'Workload Identity Federation lets GitHub authenticate to Google Cloud with no long-lived service account key in your repo secrets.'
  - 'Tag every image with the commit SHA so each deploy is traceable and a rollback is just redeploying an older image.'
draft: true
---

I deploy my SvelteKit projects with one pipeline: push to `main`, GitHub Actions builds a container, pushes it to Google Artifact Registry, and deploys it to Cloud Run. For a low-traffic project this can run within the free-usage allowances of GitHub Actions and Cloud Run. Check the current limits for your region before you rely on that.

This is the workflow, in the order it runs, and the one security decision that matters most.

## The flow

1. Push to `main`.
2. GitHub Actions authenticates to Google Cloud.
3. It builds a Docker image and pushes it to Artifact Registry.
4. It deploys that image to a Cloud Run service.

Four steps. The image is tagged with the commit SHA, so every running revision maps to exactly one commit.

## The trigger and the environment

```yaml
name: Build and Deploy to Cloud Run

on:
  push:
    branches: ['main']

env:
  PROJECT_ID: my-gcp-project
  GAR_NAME: app-repo
  GAR_LOCATION: europe-west1
  REGION: europe-north1
  SERVICE: my-app
```

Keeping the project, registry and service names in one `env` block makes the file easy to copy into a new project. You change five values and the rest stays put.

## No stored keys: Workload Identity Federation

The old way to let CI talk to Google Cloud was to create a service account, download a JSON key, and paste it into GitHub secrets. That key is long-lived, powerful and easy to leak.

Workload Identity Federation removes it. GitHub proves who it is with a short-lived OIDC token, and Google Cloud exchanges that for temporary access. The workflow only needs permission to request the token:

```yaml
permissions:
  contents: read
  id-token: write
```

The authentication step then looks like this:

```yaml
- name: Google Auth
  id: auth
  uses: google-github-actions/auth@v3
  with:
    token_format: access_token
    workload_identity_provider: ${{ secrets.WIF_PROVIDER }}
    service_account: ${{ secrets.WIF_SERVICE_ACCOUNT }}
```

Those two secrets are identifiers, not credentials. If someone reads them, they still cannot authenticate, because the trust is tied to your repository.

You do the one-time setup in Google Cloud: create a workload identity pool and provider for GitHub, grant the service account the roles it needs (Cloud Run admin, service account user, Artifact Registry access), and allow your repository to impersonate it. Follow the principle of least privilege here. Give it only what it needs to deploy.

## Build and push

```yaml
- name: Docker Auth
  run: gcloud auth configure-docker "${{ env.GAR_LOCATION }}-docker.pkg.dev"

- name: Build and Push Container
  run: |
    IMAGE="${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.GAR_NAME }}/${{ env.SERVICE }}:${{ github.sha }}"
    docker build -t "$IMAGE" ./
    docker push "$IMAGE"
```

Tagging with `github.sha` instead of `latest` matters. You always know which commit a revision runs, and rolling back is deploying an older SHA, not guessing which image `latest` used to be.

## Deploy

```yaml
- name: Deploy to Cloud Run
  id: deploy
  uses: google-github-actions/deploy-cloudrun@v3
  with:
    service: ${{ env.SERVICE }}
    region: ${{ env.REGION }}
    image: ${{ env.GAR_LOCATION }}-docker.pkg.dev/${{ env.PROJECT_ID }}/${{ env.GAR_NAME }}/${{ env.SERVICE }}:${{ github.sha }}

- name: Show Output
  run: echo ${{ steps.deploy.outputs.url }}
```

The last step prints the service URL, which is handy in the run log.

## One workflow for dev and production

I use the same file for both environments and pick the service name from the branch:

```yaml
SERVICE: ${{ fromJSON('["my-app", "my-app-dev"]')[contains(github.ref_name, 'dev')] }}
```

A push to a branch with `dev` in its name deploys `my-app-dev`. Everything else deploys `my-app`. Add `dev` to the trigger branches and you have two environments from one workflow.

## Secrets at build time

Some builds need values from the environment. I pass a single decryption key as a build argument and let the app read its encrypted environment file, rather than passing many secrets into the build. That keeps the workflow short and the secret surface small. The Dockerfile that makes this work is covered in the next post.

## Things that tripped me up

- **Enable the APIs first.** Cloud Run and Artifact Registry must be enabled in the project before the first run.
- **Region mismatches.** The registry location and the Cloud Run region can differ, but make sure both match what you configured.
- **Permissions errors look vague.** If auth succeeds but push or deploy fails, check the service account roles before changing the workflow.
- **Cloud Run needs the container to listen on the right port.** Make sure your server binds to `0.0.0.0` and the port Cloud Run provides.

## Why this setup is worth the hour

After the one-time Google Cloud setup, a deploy is a push. There is no key to rotate, no script to run from my laptop, and no doubt about what is running. For small projects and side products that is the right amount of pipeline.

Pair it with a well-built image and you are done. That is the next post: a multi-stage Dockerfile for SvelteKit that runs as a non-root user.

For the same discipline applied to a billing migration, read [Zero-downtime subscription migration: WooCommerce to Stripe](/blog/zero-downtime-billing-migrations/).
