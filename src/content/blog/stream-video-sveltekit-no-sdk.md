---
title: 'Video calls in SvelteKit without a Svelte SDK'
seoTitle: 'Stream Video in SvelteKit using the vanilla JavaScript client'
description: 'Stream has no dedicated Svelte SDK, so I built a telehealth video call on its JavaScript client with Svelte 5 runes. What I built, what you give up, and how to clean up so calls can rejoin.'
pubDate: 'Oct 21 2026'
heroImage: '../../assets/stream-video-cover.png'
heroImageAlt: 'A Svelte component driving a grid of video call tiles'
tags: ['svelte', 'sveltekit', 'video', 'webrtc']
takeaways:
  - 'Svelte can use a vanilla JavaScript client directly, with no wrapper, which is what makes a missing SDK workable.'
  - 'You lose the prebuilt UI, so controls, participant tiles and state tracking become your job.'
  - 'Most of the real work is cleanup: every binding you create must be released when a participant leaves or the call rejoins.'
draft: true
---

For the provider side of a telehealth product, I needed in-browser video consultations. We had started with 100ms and later moved to Stream Video. The catch was that Stream has no dedicated Svelte library. There are SDKs for React and others, but for Svelte you use the JavaScript client.

I expected that to be a problem. It turned out to be workable, and I would do it again. This is what that looks like and what it costs you.

## Why Svelte makes this possible

Svelte does not need a framework-specific wrapper to talk to a plain JavaScript library. A component is just JavaScript with reactivity on top. I could import `@stream-io/video-client`, create a call, and bind its tracks to ordinary DOM elements, with no adapter layer in between.

The trade is that you build the UI yourself. A React SDK gives you ready-made components for participants, layouts and controls. With the vanilla client you get the call object and an observable of participants, and the rest is yours. The git history for this component has a long string of commits tweaking participant rendering and video element handling. That was the real cost.

## The component shape

The component takes a call ID and an already-created client, and keeps its UI state in Svelte 5 runes:

```svelte
<script lang="ts">
  import { Call, StreamVideoClient, hasAudio, hasVideo } from '@stream-io/video-client';
  import { SvelteMap } from 'svelte/reactivity';

  let { uuid, client }: { uuid: string; client: StreamVideoClient } = $props();

  let call: Call;
  let isMicrophoneOn = $state(true);
  let isVideoOn = $state(true);
  let callStatus = $state('Connecting...');
  let remoteParticipantsState = new SvelteMap<string, {
    hasAudio: boolean; hasVideo: boolean; name: string; connectionQuality: string;
  }>();
</script>
```

`SvelteMap` was a useful find. It gives you a Map whose changes trigger updates, so the participant panel stays in sync without manual invalidation.

Joining is short:

```ts
call = client.call('default', uuid);
await call.join({ create: true });
```

And the controls are thin wrappers around the call object:

```ts
await call.microphone.toggle();
await call.camera.toggle();
await call.screenShare.toggle();
```

## Binding tracks to elements

For each participant you create a `video` element and an `audio` element, then bind the participant's tracks to them. The client gives you the binding functions:

```ts
const unbindVideo = call.bindVideoElement(videoEl, participant.sessionId, 'videoTrack');
const unbindAudio = call.bindAudioElement(audioEl, participant.sessionId);
```

Two things I would do again here. I track element visibility, so the client can pause video for tiles that are off screen:

```ts
const untrack = call.trackElementVisibility(videoEl, participant.sessionId, 'videoTrack');
call.setViewport(remoteContainer);
```

And I react to a participants stream rather than polling:

```ts
call.state.participants$.subscribe((participants) => {
  for (const participant of participants) {
    if (participant.isLocalParticipant) continue;
    remoteParticipantsState.set(participant.sessionId, {
      hasAudio: hasAudio(participant),
      hasVideo: hasVideo(participant),
      name: participant.name || 'Unknown',
      connectionQuality: `${participant.connectionQuality}`,
    });
    // create and bind elements the first time we see this participant
  }
});
```

## The real work is cleanup

Every `bindVideoElement`, `bindAudioElement` and `trackElementVisibility` call returns a function that releases it. If you do not call it, you leak elements and subscriptions. In a long call with people joining and leaving, that adds up.

I keep each release function in a map keyed by session ID. When a participant leaves, I release their bindings and remove their elements:

```ts
for (const sessionId of remoteParticipantsState.keys()) {
  if (!currentParticipantIds.has(sessionId)) {
    remoteBindings.get(sessionId)?.();
    remoteVideoTrackings.get(sessionId)?.();
    audioBindings.get(sessionId)?.();
    remoteParticipantsState.delete(sessionId);
    document.querySelector(`#participant-${sessionId}`)?.remove();
  }
}
```

One function releases everything at once:

```ts
function cleanupCallResources() {
  localVideoBinding?.();
  for (const [, unbind] of remoteBindings) unbind?.();
  remoteBindings.clear();
  remoteParticipantsState.clear();
  if (callTimer) clearInterval(callTimer);
}
```

## Rejoining is a first-class feature

Healthcare video calls drop. Networks fail, tabs sleep, people close the laptop. A consultation that cannot recover is a bad one.

So rejoin is a real code path, not an afterthought. It cleans up the old resources, resets the state, and creates a fresh call instance:

```ts
async function rejoinCall() {
  cleanupCallResources();
  call = client.call('default', uuid);
  await call.join({ create: true });
  setupLocalParticipant();
  setupRemoteParticipants();
}
```

If the cleanup function misses anything, rejoin is where it shows: duplicate videos, doubled audio. That is why I put so much effort into releasing everything.

## What you give up

Be honest with yourself about the trade before choosing this route:

- **No prebuilt components.** Layouts, participant tiles, device pickers and call controls are all yours.
- **More direct DOM work.** Creating and removing media elements by hand is not idiomatic Svelte, and it sits awkwardly beside declarative markup.
- **Less documentation for your exact stack.** You will read the client's types and the React docs and translate.

What you get is control and no dependency on a framework wrapper that may or may not exist next year.

## Would I do it again

Yes. The pattern is simple once you see it: create the call, subscribe to participants, bind elements, and release everything when anything goes away. The rest is UI work, and Svelte is good at UI.

If your stack lacks an official SDK, check whether the vanilla client is enough before you switch stacks. Often it is.

The reliability thinking behind a flow like this is in [Building a telehealth startup: 5 engineering lessons from Medsi](/blog/building-and-selling-a-telehealth-startup/).
