// Video player behaviour, for any framework's markup (video-player.css paints
// it). Inside the root [data-slot="video-player"]:
//   <video controls playsinline preload="none" src=".." poster="..">
//     with a <track kind="captions" default> when it has captions
//   [data-slot="video-start"]       the large play button over the poster
//   [data-slot="video-retry"]       a button that loads a failed file again
//   [data-slot="video-play"]        a button, aria-pressed while it plays
//   [data-slot="video-seek"]        an <input type="range"> in seconds
//   [data-slot="video-time"]        the time reached
//   [data-slot="video-length"]      the length, once the file reports it
//   [data-slot="video-captions"]    a button, aria-pressed while they show
//   [data-slot="video-caption"]     the box the caption is written in
//   [data-slot="video-mute"]        a button, aria-pressed while muted
//   [data-slot="video-fullscreen"]  a button, aria-pressed while it fills
// The root carries data-ready once this runs, data-started from the first
// play, data-playing while it plays, data-waiting while it buffers and
// data-failed when the file did not load. Without this script the browser's
// own controls stay.

import { clock } from "./audio.ts";

/** Seconds an arrow key moves. */
const STEP = 5;

/** iPhone Safari fills the screen with the <video> alone, in its own player. */
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

type Part = <T extends HTMLElement>(slot: string) => T | null;

/** Writes the current caption into its box, so it never covers the picture. */
function captions(clip: HTMLVideoElement, part: Part, signal: AbortSignal) {
  const track = clip.querySelector("track")?.track;
  const button = part<HTMLButtonElement>("video-captions");
  const box = part("video-caption");
  if (!track || !box) return () => {};
  let on = true;

  const write = () => {
    box.textContent = [...(track.activeCues ?? [])]
      .map((cue) => (cue as VTTCue).getCueAsHTML().textContent)
      .join(" ");
  };
  // A hidden track still reports its cues; the browser draws a showing one.
  const show = () => {
    track.mode = on ? "hidden" : "disabled";
    box.hidden = !on;
    button?.setAttribute("aria-pressed", String(on));
    write();
  };
  const toggle = () => {
    on = !on;
    show();
  };

  track.addEventListener("cuechange", write, { signal });
  button?.addEventListener("click", toggle, { signal });
  // The iPhone's own player cannot show the box.
  const native = () => (track.mode = on ? "showing" : "disabled");
  clip.addEventListener("webkitbeginfullscreen", native, { signal });
  clip.addEventListener("webkitendfullscreen", show, { signal });
  show();

  return toggle;
}

/** Fills the screen with the root, so its captions and controls come along. */
function fullscreen(
  root: HTMLElement,
  clip: IosVideo,
  part: Part,
  signal: AbortSignal,
) {
  const button = part<HTMLButtonElement>("video-fullscreen");
  const filled = () => document.fullscreenElement === root;

  const toggle = () => {
    if (filled()) document.exitFullscreen().catch(() => {});
    else if (document.fullscreenEnabled)
      root.requestFullscreen().catch(() => {});
    else clip.webkitEnterFullscreen?.();
  };
  const mark = () => button?.setAttribute("aria-pressed", String(filled()));

  if (button)
    button.hidden = !document.fullscreenEnabled && !clip.webkitEnterFullscreen;
  button?.addEventListener("click", toggle, { signal });
  document.addEventListener("fullscreenchange", mark, { signal });

  return toggle;
}

/** Starts the player in `root`. Returns the teardown. */
export function videoPlayer(root: HTMLElement): () => void {
  const clip = root.querySelector("video");
  if (!clip) return () => {};
  const part: Part = (slot) => root.querySelector(`[data-slot="${slot}"]`);
  const start = part<HTMLButtonElement>("video-start");
  const play = part<HTMLButtonElement>("video-play");
  const seek = part<HTMLInputElement>("video-seek");
  const time = part("video-time");
  const total = part("video-length");
  const mute = part<HTMLButtonElement>("video-mute");
  const stop = new AbortController();
  const { signal } = stop;
  // The range follows playback, except while the reader drags it.
  let dragging = false;

  const length = () =>
    Number.isFinite(clip.duration) ? clip.duration : Number(seek?.max) || 0;

  const show = () => {
    const at = clock(clip.currentTime);
    if (time) time.textContent = at;
    if (!seek) return;
    if (!dragging) seek.value = String(clip.currentTime);
    seek.setAttribute("aria-valuetext", `${at} of ${clock(length())}`);
  };
  const sized = () => {
    if (!Number.isFinite(clip.duration)) return;
    if (seek) seek.max = String(clip.duration);
    if (total) total.textContent = clock(clip.duration);
    show();
  };
  const mark = () => {
    root.toggleAttribute("data-playing", !clip.paused);
    play?.setAttribute("aria-pressed", String(!clip.paused));
  };
  const waiting = (on: boolean) => () =>
    root.toggleAttribute("data-waiting", on);

  const begin = () => {
    // The start button hides now, and focus must not fall back to the page.
    const held = document.activeElement === start;
    root.toggleAttribute("data-started", true);
    if (held) play?.focus({ preventScroll: true });
    mark();
  };
  const run = () => clip.play().catch(() => {});
  const toggle = () => {
    if (clip.paused) run();
    else clip.pause();
  };
  const move = (seconds: number) => {
    clip.currentTime = Math.min(length(), Math.max(0, seconds));
    show();
  };

  const fail = () => {
    waiting(false)();
    root.toggleAttribute("data-failed", true);
  };
  const retry = () => {
    const at = clip.currentTime;
    root.removeAttribute("data-failed");
    clip.load();
    clip.currentTime = at;
    run();
    play?.focus({ preventScroll: true });
  };

  const toggleMute = () => (clip.muted = !clip.muted);
  const muted = () => mute?.setAttribute("aria-pressed", String(clip.muted));
  const toggleCaptions = captions(clip, part, signal);
  const toggleFullscreen = fullscreen(root, clip, part, signal);

  const keys: Record<string, () => void> = {
    " ": toggle,
    k: toggle,
    ArrowLeft: () => move(clip.currentTime - STEP),
    ArrowRight: () => move(clip.currentTime + STEP),
    m: toggleMute,
    c: toggleCaptions,
    f: toggleFullscreen,
  };
  const press = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Space already presses a focused button.
    if (event.key === " " && event.target instanceof HTMLButtonElement) return;
    const act = keys[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };

  const on = (
    target: EventTarget | null,
    events: string,
    listener: (event: never) => void,
  ) => {
    for (const name of events.split(" "))
      target?.addEventListener(name, listener as EventListener, { signal });
  };

  on(clip, "play", begin);
  on(clip, "pause", mark);
  on(clip, "timeupdate seeked", show);
  on(clip, "loadedmetadata", sized);
  on(clip, "waiting", waiting(true));
  on(clip, "playing pause", waiting(false));
  on(clip, "error", fail);
  on(clip, "volumechange", muted);

  on(clip, "click", toggle);
  on(start, "click", run);
  on(play, "click", toggle);
  on(part("video-retry"), "click", retry);
  on(mute, "click", toggleMute);
  on(root, "keydown", press);

  on(seek, "input", () => {
    dragging = true;
    move(Number(seek!.value));
  });
  on(seek, "change", () => {
    dragging = false;
    show();
  });

  // A video takes focus only with its own controls, and a dialog may have given
  // it focus already.
  const focused = document.activeElement === clip;
  clip.controls = false;
  root.toggleAttribute("data-ready", true);
  if (focused) start?.focus({ preventScroll: true });

  sized();
  muted();
  mark();
  if (clip.error) fail();
  // Asked for here as well as by the attribute: a call made in the reader's
  // own click may start with sound where the attribute may not.
  if (clip.autoplay) run();

  return () => {
    stop.abort();
    clip.pause();
  };
}
