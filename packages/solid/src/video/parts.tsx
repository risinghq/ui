// The looping video's parts: the box that plays and holds the clip, the clip,
// and the toggle. This module loads no CSS.

import { video } from "@risinghq/ui/video";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal } from "solid-js";

/** The box. It holds one VideoClip and at most one VideoToggle, and plays the
    clip only while the box is on screen. */
export function VideoRoot(
  props: Omit<JSX.HTMLAttributes<HTMLDivElement>, "ref">,
): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? video(el) : undefined));
  return <div data-slot="video" {...props} ref={setRoot} />;
}

/** The clip: muted, looping and decorative. Its ref is the video element. */
export function VideoClip(
  props: JSX.VideoHTMLAttributes<HTMLVideoElement>,
): JSX.Element {
  return (
    <video
      muted
      loop
      playsinline
      preload="none"
      aria-hidden="true"
      {...props}
    />
  );
}

/** Plays and holds the clip. aria-pressed is true while it is held. */
export function VideoToggle(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement>,
): JSX.Element {
  return (
    <button
      type="button"
      data-slot="video-toggle"
      aria-pressed="false"
      {...props}
    />
  );
}
