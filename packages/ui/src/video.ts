// Video behaviour, for any framework's markup (media.css paints it).
//
// video(): a muted loop that plays only while it is on screen in a visible
// tab. It holds on its poster when motion is off or the reader asks to save
// data, and its toggle plays or pauses it for good. Inside the root:
//   <video muted loop playsinline preload="none" poster="..">
//   [data-slot="video-toggle"]  an optional button, aria-pressed while held
// The root carries data-playing while the clip plays.
//
// embed(): a facade for a third-party player. The root carries data-src and
// data-title and holds a poster and [data-slot="video-embed-play"]. A click
// adds the iframe, so the player loads only when the reader asks for it.

import { motionAllowed } from "./motion.ts";
import { watchPresence } from "./presence.ts";

function saveData(): boolean {
  const nav = navigator as { connection?: { saveData?: boolean } };
  return nav.connection?.saveData === true;
}

/** Starts the looping video in `root`. Returns the teardown. */
export function video(root: HTMLElement): () => void {
  const clip = root.querySelector("video");
  if (!clip) return () => {};
  const toggle = root.querySelector<HTMLButtonElement>(
    '[data-slot="video-toggle"]',
  );
  // React does not render the muted attribute, and only a muted clip may
  // play without a gesture.
  clip.muted = true;
  // The reader's own play or pause outranks motion and save-data.
  let chosen: boolean | undefined;
  const intent = () => chosen ?? (motionAllowed() && !saveData());

  const update = () => {
    toggle?.setAttribute("aria-pressed", String(!intent()));
    const play = intent() && presence.shown();
    if (play && clip.paused) clip.play().catch(() => {});
    else if (!play && !clip.paused) clip.pause();
  };
  const mark = () => root.toggleAttribute("data-playing", !clip.paused);
  const press = () => {
    chosen = !intent();
    update();
  };

  const presence = watchPresence(root, update);
  clip.addEventListener("play", mark);
  clip.addEventListener("pause", mark);
  toggle?.addEventListener("click", press);
  update();

  return () => {
    presence.destroy();
    clip.removeEventListener("play", mark);
    clip.removeEventListener("pause", mark);
    toggle?.removeEventListener("click", press);
    clip.pause();
  };
}

/** Starts the embed facade in `root`. Returns the teardown. */
export function embed(root: HTMLElement): () => void {
  const button = root.querySelector<HTMLButtonElement>(
    '[data-slot="video-embed-play"]',
  );
  const src = root.dataset.src;
  if (!button || !src) return () => {};
  let frame: HTMLIFrameElement | undefined;

  const play = () => {
    const url = new URL(src, location.href);
    url.searchParams.set("autoplay", "1");
    frame = document.createElement("iframe");
    frame.src = url.href;
    frame.title = root.dataset.title ?? "";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    root.appendChild(frame);
    root.toggleAttribute("data-playing", true);
    frame.focus();
  };
  button.addEventListener("click", play, { once: true });

  return () => {
    button.removeEventListener("click", play);
    frame?.remove();
    root.removeAttribute("data-playing");
  };
}
