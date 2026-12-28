// Which of `count` things shows now, for anything that takes turns in place.
// It advances on an interval, or follows a media element through a list of
// cues, and only while `root` is on screen in a visible tab. It paints
// nothing: the caller marks up the shown index.

import { watchPresence } from "./presence.ts";

export type MediaClock = {
  media: HTMLMediaElement;
  /**
   * Media times in seconds. The first item shows until the first cue, and
   * each cue brings in the next item, wrapping to the first after the last.
   */
  cues: readonly number[];
};

/** Milliseconds each item shows, or a media element to follow. */
export type CycleClock = number | MediaClock;

export type CycleOptions = {
  count: number;
  /** The index shown now. Defaults to 0. */
  start?: number;
  /** Defaults to 3000. */
  clock?: CycleClock;
  /** Whether it may run now, read again when the motion switches change. */
  allowed?(): boolean;
  /** Shows `index`. Called only when the index changes. */
  onChange(index: number): void;
};

type Clock = { start(): void; stop(): void };

/** Starts the turns. Returns the teardown. */
export function cycle(
  root: Element,
  {
    count,
    start = 0,
    clock = 3000,
    allowed = () => true,
    onChange,
  }: CycleOptions,
): () => void {
  if (count < 2) return () => {};
  let index = start;

  function show(turn: number) {
    const next = turn % count;
    if (next === index) return;
    index = next;
    onChange(next);
  }

  const turns =
    typeof clock === "number"
      ? everyInterval(clock, () => show(index + 1))
      : followMedia(clock, show);

  let running = false;
  const presence = watchPresence(root, () => {
    if ((presence.shown() && allowed()) === running) return;
    running = !running;
    if (running) turns.start();
    else turns.stop();
  });

  return () => {
    presence.destroy();
    if (running) turns.stop();
  };
}

function everyInterval(ms: number, advance: () => void): Clock {
  let timer: ReturnType<typeof setInterval>;
  return {
    start() {
      timer = setInterval(advance, ms);
    },
    stop: () => clearInterval(timer),
  };
}

const MEDIA_EVENTS = [
  "playing",
  "pause",
  "seeking",
  "seeked",
  "ratechange",
  "emptied",
];

/** Sleeps until the next cue, so a playing clip costs no work per frame. */
function followMedia(
  { media, cues }: MediaClock,
  show: (turn: number) => void,
): Clock {
  const times = cues.toSorted((a, b) => a - b);
  let timer: ReturnType<typeof setTimeout>;

  function sync() {
    clearTimeout(timer);
    const now = media.currentTime;
    const passed = times.filter((time) => time <= now).length;
    show(passed);

    const next = times[passed];
    const rate = media.playbackRate;
    // A clip that stalls for data fires "playing" when it moves again.
    const moving =
      !media.paused &&
      rate > 0 &&
      media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA;
    if (moving && next !== undefined)
      timer = setTimeout(sync, ((next - now) / rate) * 1000);
  }

  return {
    start() {
      for (const type of MEDIA_EVENTS) media.addEventListener(type, sync);
      sync();
    },
    stop() {
      for (const type of MEDIA_EVENTS) media.removeEventListener(type, sync);
      clearTimeout(timer);
    },
  };
}
