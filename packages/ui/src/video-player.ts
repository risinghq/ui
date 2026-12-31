// Video player behaviour, for any framework's markup (video-player.css paints
// it). Inside the root [data-slot="video-player"]:
//   <video controls playsinline preload="none" src=".." poster="..">
//     with a <track kind="captions" default> when it has captions
//   [data-slot="video-start"]       the large play button over the poster
//   [data-slot="video-retry"]       a button that loads a failed file again
//   [data-slot="video-caption"]     the box the caption is written in; not a p, whose margin pages reset
//   [data-slot="video-controls"]    everything below, shown and hidden as one
//   [data-slot="video-seek"]        an <input type="range"> in seconds
//   [data-slot="video-hover"]       the time under the pointer on the seek bar
//   [data-slot="video-play"]        a button, aria-pressed while it plays
//   [data-slot="video-mute"]        a button, aria-pressed while muted
//   [data-slot="video-volume"]      an <input type="range"> from 0 to 1
//   [data-slot="video-time"]        the time reached
//   [data-slot="video-length"]      the length, once the file reports it
//   [data-slot="video-speed"]       a button that steps through the speeds
//   [data-slot="video-captions"]    a button, aria-pressed while they show
//   [data-slot="video-fullscreen"]  a button, aria-pressed while it fills
// The root carries data-ready once this runs, data-started from the first
// play, data-playing while it plays, data-idle while it plays and nobody
// reaches for the controls, data-waiting while it buffers and data-failed when
// the file did not load. The bars carry --fill, --loaded and --at as fractions.
// Without this script the browser's own controls stay.

import { clock } from "./audio.ts";

/** Seconds an arrow key moves. */
const STEP = 5;
const VOLUME_STEP = 0.05;
const RATES = [1, 1.25, 1.5, 2, 0.75];
/** Milliseconds without a sign of the reader before the controls hide. */
const REST = 2500;
const VOLUME_KEY = "video-volume";

/** iPhone Safari fills the screen with the <video> alone, in its own player. */
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

type Player = {
  root: HTMLElement;
  clip: IosVideo;
  part: <T extends HTMLElement>(slot: string) => T | null;
  /** Listens for space-separated events until the player is torn down. */
  on: (
    target: EventTarget | null | undefined,
    events: string,
    listener: (event: never) => void,
  ) => void;
};

/** Writes the current caption into its box. Returns its toggle. */
function captions({ clip, part, on }: Player) {
  const track = clip.querySelector("track")?.track;
  const button = part("video-captions");
  const box = part("video-caption");
  if (!track || !box) return () => {};
  let shown = true;

  const write = () => {
    box.textContent = [...(track.activeCues ?? [])]
      .map((cue) => (cue as VTTCue).getCueAsHTML().textContent)
      .join(" ");
  };
  // A hidden track still reports its cues; the browser draws a showing one.
  const show = () => {
    track.mode = shown ? "hidden" : "disabled";
    box.hidden = !shown;
    button?.setAttribute("aria-pressed", String(shown));
    write();
  };
  const toggle = () => {
    shown = !shown;
    show();
  };
  // The iPhone's own player cannot show the box.
  const native = () => (track.mode = shown ? "showing" : "disabled");

  on(track, "cuechange", write);
  on(button, "click", toggle);
  on(clip, "webkitbeginfullscreen", native);
  on(clip, "webkitendfullscreen", show);
  show();

  return toggle;
}

/** Fills the screen with the root, so its captions and controls come along. */
function fullscreen({ root, clip, part, on }: Player) {
  const button = part("video-fullscreen");
  const filled = () => document.fullscreenElement === root;

  const toggle = () => {
    if (filled()) document.exitFullscreen().catch(() => {});
    else if (document.fullscreenEnabled)
      root.requestFullscreen().catch(() => {});
    else clip.webkitEnterFullscreen?.();
  };

  if (button)
    button.hidden = !document.fullscreenEnabled && !clip.webkitEnterFullscreen;
  on(button, "click", toggle);
  on(document, "fullscreenchange", () =>
    button?.setAttribute("aria-pressed", String(filled())),
  );

  return toggle;
}

/** The volume last chosen on this site; storage may be blocked. */
function savedVolume() {
  try {
    const level = Number(localStorage.getItem(VOLUME_KEY));
    return level > 0 && level <= 1 ? level : 1;
  } catch {
    return 1;
  }
}

/** Mutes, and moves the volume. The bar reads 0 while muted. */
function volume({ clip, part, on }: Player) {
  const button = part("video-mute");
  const bar = part<HTMLInputElement>("video-volume");
  // What unmuting returns to: not the last value a drag to 0 passed through.
  let settled = savedVolume();
  const level = () => (clip.muted ? 0 : clip.volume);

  const show = () => {
    button?.setAttribute("aria-pressed", String(level() === 0));
    if (!bar) return;
    bar.value = String(level());
    bar.style.setProperty("--fill", bar.value);
    bar.setAttribute("aria-valuetext", `${Math.round(level() * 100)}%`);
  };

  const set = (next: number) => {
    clip.volume = next || settled;
    clip.muted = next === 0;
  };
  const settle = () => {
    if (level() === 0) return;
    settled = level();
    try {
      localStorage.setItem(VOLUME_KEY, String(settled));
    } catch {
      // The volume then lasts for this visit to the page.
    }
  };

  const step = (by: number) => {
    const next = Math.round((level() + by) * 100) / 100;
    set(Math.min(1, Math.max(0, next)));
    settle();
  };
  const toggle = () => set(level() === 0 ? settled : 0);

  on(button, "click", toggle);
  on(bar, "input", () => set(Number(bar!.value)));
  on(bar, "change", settle);
  on(clip, "volumechange", show);
  if (!clip.muted) set(settled);
  show();

  return { bar, step, toggle };
}

/** Steps through the speeds, and back to the first after the last. */
function speed({ clip, part, on }: Player) {
  const button = part("video-speed");

  on(button, "click", () => {
    const next = RATES[(RATES.indexOf(clip.playbackRate) + 1) % RATES.length]!;
    // Loading a file again returns it to the default rate.
    clip.defaultPlaybackRate = next;
    clip.playbackRate = next;
  });
  on(clip, "ratechange", () => {
    if (!button) return;
    button.textContent = `${clip.playbackRate}×`;
    button.setAttribute(
      "aria-label",
      `${button.dataset.label ?? "Speed"} ${button.textContent}`,
    );
  });
}

/** Keeps the clock and the seek bar. Returns the move to a time. */
function seeking({ clip, part, on }: Player) {
  const seek = part<HTMLInputElement>("video-seek");
  const time = part("video-time");
  const total = part("video-length");
  const hover = part("video-hover");
  // The bar follows playback, except while the reader drags it.
  let dragging = false;

  const length = () =>
    Number.isFinite(clip.duration) ? clip.duration : Number(seek?.max) || 0;
  const fraction = (seconds: number) => String(seconds / (length() || 1));

  const show = () => {
    const at = clock(clip.currentTime);
    if (time) time.textContent = at;
    if (!seek) return;
    if (!dragging) seek.value = String(clip.currentTime);
    seek.style.setProperty("--fill", fraction(Number(seek.value)));
    seek.setAttribute("aria-valuetext", `${at} of ${clock(length())}`);
  };
  const loaded = () => {
    const { buffered, currentTime } = clip;
    let end = 0;
    for (let i = 0; i < buffered.length; i++)
      if (buffered.start(i) <= currentTime) end = buffered.end(i);
    seek?.style.setProperty("--loaded", fraction(end));
  };
  const sized = () => {
    if (!Number.isFinite(clip.duration)) return;
    if (seek) seek.max = String(clip.duration);
    if (total) total.textContent = clock(clip.duration);
    show();
  };
  const move = (seconds: number) => {
    clip.currentTime = Math.min(length(), Math.max(0, seconds));
    show();
  };
  const point = (event: PointerEvent) => {
    if (!seek || !hover) return;
    const { left, width } = seek.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, (event.clientX - left) / width));
    hover.style.setProperty("--at", String(at));
    hover.textContent = clock(at * length());
  };

  on(clip, "timeupdate seeked", show);
  on(clip, "progress timeupdate", loaded);
  on(clip, "loadedmetadata", sized);
  on(seek, "input", () => {
    dragging = true;
    move(Number(seek!.value));
  });
  on(seek, "change", () => {
    dragging = false;
    show();
  });
  on(seek, "pointermove", point);
  sized();

  return move;
}

/** Hides the controls while it plays and the reader leaves them alone. */
function resting({ root, clip, part, on }: Player, signal: AbortSignal) {
  const bar = part("video-controls");
  let timer = 0;
  let held = false;

  const rest = () => {
    clearTimeout(timer);
    root.toggleAttribute("data-idle", !clip.paused && !held);
  };
  const wake = () => {
    clearTimeout(timer);
    root.removeAttribute("data-idle");
    timer = window.setTimeout(rest, REST);
  };
  // A finger does not hover: it leaves as soon as it lifts.
  const mouse =
    (act: (event: PointerEvent) => void) => (event: PointerEvent) => {
      if (event.pointerType !== "touch") act(event);
    };
  const hold = (over: boolean) =>
    mouse(() => {
      held = over;
      wake();
    });
  const leave = mouse((event) => {
    if (event.buttons === 0) rest();
  });

  on(root, "keydown focusin input", wake);
  on(clip, "play pause", wake);
  on(bar, "click", wake);
  on(root, "pointermove", mouse(wake));
  on(root, "pointerleave", leave);
  on(bar, "pointerenter", hold(true));
  on(bar, "pointerleave", hold(false));
  signal.addEventListener("abort", () => clearTimeout(timer));

  return { rest, wake };
}

/** Starts the player in `root`. Returns the teardown. */
export function videoPlayer(root: HTMLElement): () => void {
  const clip = root.querySelector("video");
  if (!clip) return () => {};
  const stop = new AbortController();
  const { signal } = stop;
  const player: Player = {
    root,
    clip,
    part: (slot) => root.querySelector(`[data-slot="${slot}"]`),
    on: (target, events, listener) => {
      for (const name of events.split(" "))
        target?.addEventListener(name, listener as EventListener, { signal });
    },
  };
  const { part, on } = player;
  const start = part("video-start");
  const play = part("video-play");
  let touched = false;

  const mark = () => {
    root.toggleAttribute("data-playing", !clip.paused);
    play?.setAttribute("aria-pressed", String(!clip.paused));
  };
  const waiting = (is: boolean) => () =>
    root.toggleAttribute("data-waiting", is);

  const begin = () => {
    // The start button hides now, and focus must not fall back to the page.
    const held = document.activeElement === start;
    root.toggleAttribute("data-started", true);
    if (held) play?.focus({ preventScroll: true });
    mark();
  };
  const run = () => void clip.play().catch(() => {});
  const toggle = () => {
    if (clip.paused) run();
    else clip.pause();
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

  const toggleCaptions = captions(player);
  const toggleFullscreen = fullscreen(player);
  const sound = volume(player);
  speed(player);
  const move = seeking(player);
  const controls = resting(player, signal);

  // A finger has no hover, so its tap on a playing picture brings the controls.
  const press = () => {
    if (!touched || clip.paused) toggle();
    else if (root.hasAttribute("data-idle")) controls.wake();
    else controls.rest();
  };
  const pressTwice = () => {
    if (!touched) toggleFullscreen();
  };

  const keys: Record<string, () => void> = {
    " ": toggle,
    k: toggle,
    ArrowLeft: () => move(clip.currentTime - STEP),
    ArrowRight: () => move(clip.currentTime + STEP),
    ArrowUp: () => sound.step(VOLUME_STEP),
    ArrowDown: () => sound.step(-VOLUME_STEP),
    m: sound.toggle,
    c: toggleCaptions,
    f: toggleFullscreen,
  };
  const type = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Space already presses a focused button, and arrows move the volume bar.
    if (event.key === " " && event.target instanceof HTMLButtonElement) return;
    if (event.key.startsWith("Arrow") && event.target === sound.bar) return;
    const act = keys[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };

  on(clip, "play", begin);
  on(clip, "pause", mark);
  on(clip, "waiting", waiting(true));
  on(clip, "playing pause", waiting(false));
  on(clip, "error", fail);

  on(root, "pointerdown", (event: PointerEvent) => {
    touched = event.pointerType === "touch";
  });
  on(clip, "click", press);
  on(clip, "dblclick", pressTwice);
  on(start, "click", run);
  on(play, "click", toggle);
  on(part("video-retry"), "click", retry);
  on(root, "keydown", type);

  // A video takes focus only with its own controls, and a dialog may have given
  // it focus already.
  const focused = document.activeElement === clip;
  clip.controls = false;
  root.toggleAttribute("data-ready", true);
  if (focused) start?.focus({ preventScroll: true });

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
