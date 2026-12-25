// A button that turns into the progress bar of what it started, then into a
// tick, then back. The theme's progress-button.css paints the states.
//
// The markup, inside the root:
//   [data-slot="progress-button-control"]  the button
//   [data-slot="progress-button-shape"]    the box that changes; it holds
//     [data-slot="progress-button-fill"]     the part already done
//     [data-slot="progress-button-disc"]     the tick, and the dots behind it
//   [data-slot="progress-button-value"]    the number, drawn here
//   [data-slot="progress-button-status"]   a live region, written here
// The root carries data-ready once measured, and data-state: "busy", "done",
// or none at rest.

import { milliseconds } from "./css-time.ts";
import { motionAllowed } from "./motion.ts";

export type ProgressButtonWork = {
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: (report: (percent: number) => void) => Promise<unknown>;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  doneLabel: string;
  failedLabel: string;
  /** The work cannot say how far it is. */
  indeterminate?: boolean;
};

export type LabelParts = {
  /** The letters both labels start with, which stay. */
  stem: string;
  /** The rest of the first label, which leaves. */
  from: string;
  /** The rest of the second, which arrives letter by letter. */
  to: string[];
};

/** Scripts whose letters stand apart, so one can move without its neighbours. */
const SEPARATE_LETTERS =
  /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}\p{P}\p{Zs}]*$/u;

/** Splits two labels into what stays, what leaves and what arrives. */
export function labelParts(label: string, busyLabel: string): LabelParts {
  if (!SEPARATE_LETTERS.test(label + busyLabel)) {
    return { stem: "", from: label, to: [busyLabel] };
  }
  const before = [...label.normalize()];
  const after = [...busyLabel.normalize()];
  let shared = 0;
  while (shared < before.length && before[shared] === after[shared]) shared++;
  return {
    stem: before.slice(0, shared).join(""),
    from: before.slice(shared).join(""),
    to: after.slice(shared),
  };
}

const slot = (root: HTMLElement, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="progress-button-${name}"]`)!;

function part(name: string): HTMLElement {
  const el = document.createElement("span");
  el.dataset.slot = `progress-button-${name}`;
  return el;
}

/**
 * Waits for what moves in `el` now, for as long as its tokens make it take. A
 * loop has no end to wait for.
 */
const still = (el: HTMLElement) =>
  Promise.allSettled(
    el
      .getAnimations({ subtree: true })
      .filter((move) => move.effect?.getComputedTiming().endTime !== Infinity)
      .map((move) => move.finished),
  );

/** Two digits that roll to each new number. It never shows a mix of two. */
function counter(el: HTMLElement) {
  const digits = [part("digit"), part("digit")];
  let shown = "00";
  let wanted = "00";
  let isRolling = false;

  function face(char: string) {
    const span = part("face");
    span.textContent = char;
    return span;
  }

  function reset() {
    shown = wanted = "00";
    for (const digit of digits) digit.replaceChildren(face("0"));
  }

  /** Rolls to the wanted number, then again if another came meanwhile. */
  async function roll() {
    if (isRolling || shown === wanted) return;
    isRolling = true;
    const next = wanted;
    const old: Element[] = [];

    digits.forEach((digit, i) => {
      if (next[i] === shown[i]) return;
      for (const leaving of digit.children) {
        leaving.setAttribute("data-old", "");
        old.push(leaving);
      }
      const arriving = face(next[i]);
      arriving.setAttribute("data-new", "");
      digit.append(arriving);
    });
    shown = next;

    await still(el);
    for (const leaving of old) leaving.remove();
    isRolling = false;
    void roll();
  }

  el.replaceChildren(...digits, "%");
  reset();

  return {
    reset,
    show(percent: number) {
      // The tick says it is complete; the number stops one short.
      const whole = Math.min(Math.floor(percent), 99);
      wanted = String(whole).padStart(2, "0");
      void roll();
    },
  };
}

/** The rings the dots settle on: distance and size, in disc widths. */
const RINGS = [
  { reach: 0.47, size: 0.06 },
  { reach: 0.43, size: 0.042 },
  { reach: 0.35, size: 0.028 },
];
/** Between two dots, in radians: the golden angle, which never lines them up. */
const TURN = (137.5 * Math.PI) / 180 / RINGS.length;

/** Dots that fly out from behind the tick. The same ones every time. */
function dots(count: number): HTMLElement[] {
  return Array.from({ length: count }, (_, i) => {
    const ring = RINGS[i % RINGS.length];
    const stray = Math.sin(i * 12.9898);
    const angle = i * TURN + stray * 0.15;
    const reach = ring.reach + stray * 0.03;
    const dot = part("dot");
    dot.style.setProperty("--x", (reach * Math.cos(angle)).toFixed(3));
    dot.style.setProperty("--y", (reach * Math.sin(angle)).toFixed(3));
    dot.style.setProperty("--size", String(ring.size));
    return dot;
  });
}

/**
 * Starts the button in `root`. `read` returns the work as it is now, so its
 * labels and action may change between presses. Returns the teardown.
 */
export function progressButton(
  root: HTMLElement,
  read: () => ProgressButtonWork,
): () => void {
  const control = slot(root, "control");
  const shape = slot(root, "shape");
  const disc = slot(root, "disc");
  const status = slot(root, "status");
  const number = counter(slot(root, "value"));
  const listening = new AbortController();
  const { signal } = listening;
  let isRunning = false;

  const token = (name: string) =>
    getComputedStyle(root).getPropertyValue(`--progress-button-${name}`);

  function setValue(percent: number) {
    root.style.setProperty("--value", String(percent));
    shape.setAttribute("aria-valuenow", String(Math.round(percent)));
  }

  function open({ busyLabel, indeterminate }: ProgressButtonWork) {
    number.reset();
    root.toggleAttribute("data-indeterminate", indeterminate === true);
    root.style.setProperty("--value", "0");
    root.dataset.state = "busy";
    control.setAttribute("aria-disabled", "true");
    shape.removeAttribute("aria-hidden");
    shape.setAttribute("role", "progressbar");
    shape.setAttribute("aria-label", busyLabel);
    if (!indeterminate) shape.setAttribute("aria-valuenow", "0");
    status.textContent = busyLabel;
  }

  function endProgress() {
    shape.setAttribute("aria-hidden", "true");
    for (const name of ["role", "aria-label", "aria-valuenow"])
      shape.removeAttribute(name);
  }

  function rest() {
    delete root.dataset.state;
    control.removeAttribute("aria-disabled");
    isRunning = false;
  }

  async function celebrate({ doneLabel }: ProgressButtonWork) {
    // The bar is full before it closes.
    root.style.setProperty("--value", "100");
    await still(root);
    if (signal.aborted) return;

    endProgress();
    status.textContent = doneLabel;
    root.dataset.state = "done";
    if (motionAllowed()) {
      const count = Number.parseInt(token("dots"), 10);
      disc.prepend(...dots(Number.isNaN(count) ? 48 : count));
    }

    const hold = milliseconds(token("hold") || "1100ms");
    await new Promise((resolve) => setTimeout(resolve, hold));
    if (signal.aborted) return;

    rest();
    await still(shape);
    if (!isRunning) clearDots();
  }

  function clearDots() {
    for (const dot of disc.querySelectorAll(
      '[data-slot="progress-button-dot"]',
    ))
      dot.remove();
  }

  async function run() {
    if (isRunning) return;
    isRunning = true;
    clearDots();
    const work = read();
    let isOver = false;
    open(work);

    try {
      await work.action((percent) => {
        if (isOver || signal.aborted || work.indeterminate) return;
        const value = Math.min(Math.max(percent, 0), 100);
        setValue(value);
        number.show(value);
      });
      isOver = true;
      // Work that ends at once still opens the bar, or it would only flicker.
      await still(shape);
      if (!signal.aborted) await celebrate(work);
    } catch (error) {
      isOver = true;
      if (signal.aborted) return;
      endProgress();
      status.textContent = work.failedLabel;
      rest();
      if (work.onError) work.onError(error);
      else reportError(error);
    }
  }

  // The width of a label is not known to CSS, and the shape starts from it.
  const measuring = new ResizeObserver(() => {
    root.style.setProperty("--width", `${control.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  measuring.observe(control);
  control.addEventListener("click", () => void run(), { signal });

  return () => {
    listening.abort();
    measuring.disconnect();
    clearDots();
    endProgress();
    rest();
    root.removeAttribute("data-ready");
  };
}
