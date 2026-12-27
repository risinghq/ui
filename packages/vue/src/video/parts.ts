// Written by scripts/vue-from-solid.ts from packages/solid/src/video/parts.tsx.
// Change that file and run `bun run vue`.

// The looping video's parts: the box that plays and holds the clip, the clip,
// and the toggle. This module loads no CSS.

import { video } from "@risinghq/ui/video";
import { type ButtonHTMLAttributes, type VideoHTMLAttributes } from "vue";

import { component, type Attrs } from "../component.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "../part.ts";

/** The box. It holds one VideoClip and at most one VideoToggle, and plays the
    clip only while the box is on screen. */
export const VideoRoot = part<Omit<Attrs, "ref">>(
  "VideoRoot",
  { props: [], booleans: [] },
  (props, { slots }) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? video(el) : undefined));
    return () =>
      h(
        "div",
        { "data-slot": "video", ...omit(props), ref: elementRef(setRoot) },
        [slots.default?.()],
      );
  },
);

/** The clip: muted, looping and decorative. Its ref is the video element. */
export const VideoClip = component<VideoHTMLAttributes>((props, { slots }) => {
  return h(
    "video",
    {
      muted: true,
      loop: true,
      playsinline: true,
      preload: "none",
      "aria-hidden": "true",
      ...props,
    },
    [slots.default?.()],
  );
});

/** Plays and holds the clip. aria-pressed is true while it is held. */
export const VideoToggle = component<ButtonHTMLAttributes>(
  (props, { slots }) => {
    return h(
      "button",
      {
        type: "button",
        "data-slot": "video-toggle",
        "aria-pressed": "false",
        ...props,
      },
      [slots.default?.()],
    );
  },
);
