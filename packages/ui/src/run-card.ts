// The model of a run card: agents that hand steps to each other on a strip of
// time. The present stays put and the strip slides past it, so what is over
// and what is ahead are two copies of one strip, each clipped at the present.
//
// Lengths are in units of a sixteenth of a rem, the viewBox of the links.

import { motionAllowed } from "./motion.ts";
import { watchPresence } from "./presence.ts";

export type RunAgent = {
  value: string;
  label: string;
  /** Its glyph: three rows of three, "x" for a dot. ".x. xxx .x." is a plus. */
  dots: string;
  /** A CSS colour. The chart colours in turn by default. */
  color?: string;
};

export type RunStep = {
  value: string;
  /** The `value` of the agent that does it. */
  agent: string;
  label: string;
  /** Seconds since the run began. An end ahead of the present is an estimate. */
  start: number;
  end: number;
  /** The steps that hand over to this one, by `value`. */
  after?: string[];
};

export type StepState = "past" | "active" | "ahead";

export type RunLink = {
  key: string;
  path: string;
  /** Where it leaves the step before it. */
  port: { x: number; y: number };
};

/** The height of a lane and of a step's bar, and the width of a tick. */
const LANE = 38;
const BAR = 24;
export const TICK = 95;

const CORNER = 6;
/** How far before a step its incoming link turns towards it. */
const APPROACH = 10;
/** Ticks kept drawn on each side of the present. */
const TICKS_AROUND = 9;

export function stepState(step: RunStep, now: number): StepState {
  if (now >= step.end) return "past";
  return now >= step.start ? "active" : "ahead";
}

/** The agent at work: on the step begun last, or on the one to come. */
export function activeAgent(steps: RunStep[], now: number): string | undefined {
  const byStart = steps.toSorted((a, b) => a.start - b.start);
  const step =
    byStart.findLast((s) => stepState(s, now) === "active") ??
    byStart.find((s) => stepState(s, now) === "ahead") ??
    byStart.at(-1);
  return step?.agent;
}

/** What is over and what there is, of steps and of handoffs between them. */
export function runCounts(steps: RunStep[], now: number) {
  const handoffs = steps.flatMap((step) => (step.after ?? []).map(() => step));
  return {
    steps: steps.length,
    stepsDone: steps.filter((s) => stepState(s, now) === "past").length,
    handoffs: handoffs.length,
    handoffsDone: handoffs.filter((s) => now >= s.start).length,
  };
}

/** The moments labelled around the present, never before the run. */
export function runTicks(now: number, tick: number): number[] {
  const current = Math.floor(now / tick);
  const first = Math.max(0, current - TICKS_AROUND);
  return Array.from(
    { length: current + TICKS_AROUND - first + 1 },
    (_, i) => (first + i) * tick,
  );
}

/** 65 is "1:05". */
export function runClock(seconds: number): string {
  const whole = Math.floor(seconds);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor(whole / 60) % 60;
  const rest = pad(whole % 60);
  return hours ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

/** 13 is "13 s", 65 is "1:05". */
export function runTime(seconds: number): string {
  return seconds < 60 ? `${Math.floor(seconds)} s` : runClock(seconds);
}

/** Text for a style: a length on the strip. */
export function runLength(seconds: number, tick: number): string {
  return `${((seconds / tick) * TICK) / 16}rem`;
}

function elbow(from: { x: number; y: number }, turn: number, to: typeof from) {
  if (from.y === to.y) return `M${from.x} ${from.y}H${to.x}`;
  const down = Math.sign(to.y - from.y);
  const before = Math.min(CORNER, turn - from.x);
  const after = Math.min(CORNER, to.x - turn);
  return (
    `M${from.x} ${from.y}H${turn - before}` +
    `Q${turn} ${from.y} ${turn} ${from.y + before * down}` +
    `V${to.y - after * down}` +
    `Q${turn} ${to.y} ${turn + after} ${to.y}H${to.x}`
  );
}

/**
 * The lines between steps. A step that waits for another to end is joined to
 * its end; one that starts while the other still runs branches off its side.
 */
export function runLinks(
  steps: RunStep[],
  agents: RunAgent[],
  tick: number,
): RunLink[] {
  const x = (seconds: number) => (seconds / tick) * TICK;
  const y = (step: RunStep) =>
    (agents.findIndex((agent) => agent.value === step.agent) + 0.5) * LANE;

  return steps.flatMap((step) =>
    (step.after ?? []).flatMap((value) => {
      const source = steps.find((other) => other.value === value);
      if (!source) return [];
      const key = `${value} ${step.value}`;
      const to = { x: x(step.start), y: y(step) };
      const side = Math.sign(to.y - y(source));

      if (source.end > step.start && side !== 0) {
        const port = {
          x: Math.max(x(source.start), to.x - APPROACH),
          y: y(source) + (side * BAR) / 2,
        };
        return [{ key, port, path: elbow(port, port.x, to) }];
      }
      const port = { x: Math.min(x(source.end), to.x), y: y(source) };
      const turn = Math.max(to.x - APPROACH, (port.x + to.x) / 2);
      return [{ key, port, path: elbow(port, turn, to) }];
    }),
  );
}

/** The nine cells of a glyph, in reading order. */
export function glyphDots(dots: string): { x: number; y: number }[] {
  return [...dots.replaceAll(/\s/g, "")].flatMap((cell, i) =>
    cell === "x" ? [{ x: (i % 3) * 4, y: Math.floor(i / 3) * 4 }] : [],
  );
}

export type RunMotionOptions = {
  /** Seconds since the run began, at the call. */
  elapsed: number;
  /** Seconds between two ticks. */
  tick: number;
  /** Read at each wake, so a new estimate does not restart the clock. */
  steps: () => RunStep[];
  /** Runs each whole second and as each step begins or ends. */
  onTime: (now: number) => void;
};

const DAY = 86_400;

/**
 * Runs the clock of a run card while it can be seen, sliding its strips.
 * Without motion the strips step once a second, placed by the adapter.
 */
export function runMotion(
  root: HTMLElement,
  { elapsed, tick, steps, onTime }: RunMotionOptions,
): () => void {
  const began = performance.now() - elapsed * 1000;
  const strips = root.querySelectorAll("[data-slot=run-card-strip]");
  let slides: Animation[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const next = () => {
    const now = (performance.now() - began) / 1000;
    onTime(now);
    const moments = steps().flatMap((step) => [step.start, step.end]);
    const wake = Math.min(
      Math.floor(now) + 1,
      ...moments.filter((moment) => moment > now),
    );
    // A timer may fire a hair early, so it aims just past its moment.
    timer = setTimeout(next, (wake - now) * 1000 + 2);
  };

  const slide = () => {
    slides = [...strips].map((strip) => {
      const animation = strip.animate(
        [
          { transform: "translateX(0)" },
          { transform: `translateX(-${runLength(DAY, tick)})` },
        ],
        { duration: DAY * 1000, fill: "forwards" },
      );
      // One start time keeps every copy of the strip on the same pixel.
      animation.startTime = began;
      return animation;
    });
  };

  const update = () => {
    clearTimeout(timer);
    for (const animation of slides) animation.cancel();
    slides = [];
    if (!presence.shown()) return;
    if (motionAllowed()) slide();
    next();
  };

  const presence = watchPresence(root, update);

  return () => {
    presence.destroy();
    clearTimeout(timer);
    for (const animation of slides) animation.cancel();
  };
}
