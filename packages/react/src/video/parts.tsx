// The looping video's parts: the box that plays and holds the clip, the clip,
// and the toggle. This module loads no CSS.

import { video } from "@risinghq/ui/video";
import { useCallback, type ComponentProps } from "react";

/** The box. It holds one VideoClip and at most one VideoToggle, and plays the
    clip only while the box is on screen. */
export function VideoRoot(props: Omit<ComponentProps<"div">, "ref">) {
  const attach = useCallback(
    (el: HTMLDivElement | null) => (el ? video(el) : undefined),
    [],
  );
  return <div data-slot="video" {...props} ref={attach} />;
}

/** The clip: muted, looping and decorative. Its ref is the video element. */
export function VideoClip(props: ComponentProps<"video">) {
  return (
    <video
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      {...props}
    />
  );
}

/** Plays and holds the clip. aria-pressed is true while it is held. */
export function VideoToggle(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="video-toggle"
      aria-pressed="false"
      {...props}
    />
  );
}
