---
title: 'Expo app variants: dev, test and production on one phone with EAS'
seoTitle: 'Expo app variants with EAS build profiles and app.config.ts'
description: 'How to run separate dev, test and production builds of one Expo app side by side, using EAS build profiles and a dynamic app config that changes the bundle ID and app name per variant.'
pubDate: 'Nov 11 2026'
heroImage: '../../assets/expo-variants-cover.png'
heroImageAlt: 'Three EAS build profiles mapping to separate app variants'
tags: ['react-native', 'expo', 'eas', 'mobile']
takeaways:
  - 'Set one variant environment variable per EAS build profile and derive everything else from it in app.config.ts.'
  - 'A different bundle ID and app name per variant lets dev, test and production install side by side.'
  - 'Treat EXPO_PUBLIC values as public: they are bundled into the app, so never put secrets in them.'
draft: true
---

In an earlier post I covered how much work it took to get dev, staging and prod flavors working in Flutter. The same goal in Expo is far easier. EAS build profiles plus a dynamic config file do most of it.

This is the pattern, with a made-up app name so the example stands on its own.

## The idea

You want the dev, test and production builds installed on one phone at the same time, each pointing at its own backend. For that, each variant needs:

- its own bundle identifier and Android package name,
- its own display name,
- its own environment values, such as the API base URL.

The trick is to set one variable per build profile and let the app config derive the rest from it.

## Step 1: one variable per EAS profile

In `eas.json`, each build profile sets an app variant and the environment it needs:

```json
{
  "build": {
    "development": {
      "channel": "development",
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "EXPO_PUBLIC_APP_VARIANT": "development",
        "EXPO_PUBLIC_BASE_URL": "http://localhost:8080"
      }
    },
    "test": {
      "channel": "test",
      "distribution": "store",
      "autoIncrement": true,
      "env": {
        "EXPO_PUBLIC_APP_VARIANT": "test",
        "EXPO_PUBLIC_BASE_URL": "https://api-dev.example.com"
      }
    },
    "production": {
      "channel": "production",
      "distribution": "store",
      "autoIncrement": true,
      "env": {
        "EXPO_PUBLIC_APP_VARIANT": "production",
        "EXPO_PUBLIC_BASE_URL": "https://api.example.com"
      }
    }
  }
}
```

Each profile also gets its own update channel, so over-the-air updates for one variant never reach another.

## Step 2: derive identity in app.config.ts

Switch from a static `app.json` to `app.config.ts` so the config is code:

```ts
import type { ExpoConfig } from 'expo/config';

const APP_VARIANT = process.env.EXPO_PUBLIC_APP_VARIANT ?? '';
const IS_PROD = ['production', 'preview'].includes(APP_VARIANT);

const config: ExpoConfig = {
  name: IS_PROD ? 'MyApp' : 'MyApp-Test',
  slug: 'my-app',
  ios: {
    bundleIdentifier: IS_PROD ? 'com.example.myapp' : 'com.example.myapp.test',
  },
  android: {
    package: IS_PROD ? 'com.example.myapp' : 'com.example.myapp.test',
  },
};

export default config;
```

Because the identifiers differ, the operating system treats the test and production builds as different apps. The name suffix tells you at a glance which one you tapped.

## Step 3: per-variant native config where you need it

Firebase and similar SDKs read native config files. In Expo you can point the config at different files per variant:

```ts
android: {
  googleServicesFile: IS_PROD
    ? './google-services.json'
    : './google-services-test.json',
},
ios: {
  googleServicesFile: IS_PROD
    ? './GoogleService-Info.plist'
    : './GoogleService-Info-Test.plist',
},
```

This is the part that made Flutter painful. In Expo it is one conditional, and EAS bundles the right file into the right build.

## What goes in EXPO_PUBLIC variables

Any variable starting with `EXPO_PUBLIC_` is inlined into the JavaScript bundle at build time. That means anyone with the app can read it.

That is fine for an API base URL, an analytics project token or a publishable key designed to be public. It is not fine for a private API key, a signing secret or an admin credential. Those belong on your server, never in the app.

A second thing worth knowing: values in `eas.json` are committed to your repository. If you keep anything there, keep it to values that are safe to expose, and use EAS secrets for the rest.

## Build commands

Building a variant is one command:

```sh
eas build --profile development --platform ios
eas build --profile test --platform android
eas build --profile production --platform all
```

For daily local work with the development client, you run the dev server and open the dev build you installed once.

## Gotchas

- **Restart the bundler after config changes.** Changes to `app.config.ts` and env values are picked up at startup, not live.
- **Keep the variant logic in one place.** If `IS_PROD` is computed in three files, they will drift. Compute it once in the config and pass values down.
- **Update channels need to match.** A test build listening on the production channel will receive production updates. Keep channel and variant aligned.
- **Store distribution for test builds.** If your testers use TestFlight or an internal Play track, the test profile needs store distribution with its own identifiers.

## Compared with Flutter

The goal is the same, but the effort is not. In Expo, EAS profiles and `app.config.ts` give you variants with a handful of lines. In Flutter I had to configure Gradle product flavors, Xcode schemes and a copy script by hand.

I wrote that one up too: [Flutter flavors: dev, staging and prod side by side on one phone](/blog/flutter-flavors-dev-staging-prod/).
