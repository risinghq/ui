// A product film: cues that run at set times, as a page plays a scripted scene
// of typing, clicks and answers. It runs only while `root` is on screen in a
// visible tab, and resumes where it stopped. With motion off it runs every cue
// at once, so the page shows the final frame.
//
// `root` carries `data-film`: "playing", "paused" (by the reader or off
// screen), "ended" or "still" (motion is off). A looping film never ends.

import { motionAllowed } from "./motion.ts";
import { watchPresence } from "./presence.ts";

export type Cue = {
  /** Milliseconds from the start of the film. */
  at: number;
  run(): void;
};

export type FilmState = "playing" | "paused" | "ended" | "still";

export type FilmOptions = {
  /**
   * The script. Put the scene's reset in a cue at 0, so restart() starts
   * from a clean frame.
   */
  cues: readonly Cue[];
  /** Plays as soon as `root` is shown. Defaults to true. */
  autoplay?: boolean;
  /**
   * Plays again from the first cue once the last has run. The last cue's
   * time is the loop's length, so end on a cue that holds the final frame.
   */
  loop?: boolean;
  onState?(state: FilmState): void;
};

export type Film = {
  /** Plays on, or from the start once the film has ended. */
  play(): void;
  pause(): void;
  /** Plays from the first cue. */
  restart(): void;
  state(): FilmState;
  destroy(): void;
};

export function film(
  root: HTMLElement,
  { cues, autoplay = true, loop = false, onState }: FilmOptions,
): Film {
  const script = cues.toSorted((a, b) => a.at - b.at);
  let next = 0;
  let elapsed = 0;
  let since: number | undefined;
  let wanted = autoplay;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let current: FilmState | undefined;
  // A restart from inside a cue bumps this, so the run that called it stops
  // instead of replaying the rewound script up to its old position.
  let take = 0;
  const loops = loop && script.some((cue) => cue.at > 0);

  function set(state: FilmState) {
    if (state === current) return;
    current = state;
    root.dataset.film = state;
    onState?.(state);
  }

  const position = () =>
    elapsed + (since === undefined ? 0 : performance.now() - since);

  function halt() {
    clearTimeout(timer);
    elapsed = position();
    since = undefined;
  }

  function runDue(until: number) {
    const now = take;
    while (next < script.length && script[next]!.at <= until) {
      script[next++]!.run();
      if (take !== now) return;
    }
  }

  function rewind() {
    take++;
    next = 0;
    elapsed = 0;
    since = undefined;
  }

  function arm() {
    clearTimeout(timer);
    const cue = script[next];
    if (!cue) return update();
    timer = setTimeout(() => {
      runDue(position());
      arm();
    }, cue.at - position());
  }

  function update() {
    if (!motionAllowed()) {
      halt();
      runDue(Infinity);
      return set("still");
    }
    if (next >= script.length) {
      if (!loops) {
        halt();
        return set("ended");
      }
      clearTimeout(timer);
      rewind();
    }
    if (!wanted || !presence.shown()) {
      halt();
      return set("paused");
    }
    if (since === undefined) {
      since = performance.now();
      arm();
    }
    set("playing");
  }

  function restart() {
    clearTimeout(timer);
    rewind();
    wanted = true;
    update();
  }

  const presence = watchPresence(root, update);
  update();

  return {
    play() {
      if (next >= script.length) return restart();
      wanted = true;
      update();
    },
    pause() {
      wanted = false;
      update();
    },
    restart,
    state: () => current ?? "paused",
    destroy() {
      clearTimeout(timer);
      presence.destroy();
      delete root.dataset.film;
    },
  };
}
