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

import { burst, clearBurst } from "./burst.ts";
import { progressWork, still, type ProgressWork } from "./progress-work.ts";

export type ProgressButtonWork = ProgressWork;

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

/**
 * Starts the button in `root`. `read` returns the work as it is now, so its
 * labels and action may change between presses. Returns the teardown.
 */
export function progressButton(
  root: HTMLElement,
  read: () => ProgressButtonWork,
): () => void {
  const control = slot(root, "control");
  const disc = slot(root, "disc");
  const number = counter(slot(root, "value"));
  const dots = () =>
    getComputedStyle(root).getPropertyValue("--progress-button-dots");

  // The width of a label is not known to CSS, and the shape starts from it.
  const measuring = new ResizeObserver(() => {
    root.style.setProperty("--width", `${control.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  measuring.observe(control);

  const stop = progressWork(
    root,
    {
      name: "progress-button",
      meter: slot(root, "shape"),
      onOpen: number.reset,
      onProgress: number.show,
      onDone: () => burst(disc, dots()),
      onRest: () => clearBurst(disc),
    },
    read,
  );

  return () => {
    stop();
    measuring.disconnect();
    root.removeAttribute("data-ready");
  };
}
