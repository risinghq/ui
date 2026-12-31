// A button that fills as its work advances, with a round one that buds from its
// end to stop it. The theme's progress-cancel-button.css paints and moves it.
//
// The markup, inside the root:
//   path[data-slot="progress-cancel-button-shell"]  the outline, drawn here
//   [data-slot="progress-cancel-button-face"]       what is seen in it, clipped;
//     it holds [data-slot="progress-cancel-button-meter"] and a "letters"
//   [data-slot="progress-cancel-button-room"]       every label, for its width,
//     each with data-label
//   [data-slot="progress-cancel-button-control"]    the button
//   [data-slot="progress-cancel-button-cancel"]     the button that stops it
//   [data-slot="progress-cancel-button-status"]     a live region
// progress-work.ts says what the root carries. --rest is the width of the
// button for the label it shows, measured here.

import { drawWhileMoving, joinedPills } from "./joined-pills.ts";
import { letters } from "./letters.ts";
import { progressWork, type ProgressWork } from "./progress-work.ts";

const NAME = "progress-cancel-button";

// Parts of the button's height.
/** What the open button is wider than its label's own. */
const GROWTH = 0.95;
/** Where the first shape ends when open, from the end. */
const SHOULDER = 0.82;
/** The bud before it leaves: its size, and its middle from the end. */
const BUD_SIZE = 0.41;
const BUD_PLACE = 0.45;
/** The radius of the neck. */
const NECK = 0.05;

/** Starts the button in `root`. Returns the teardown. */
export function progressCancelButton(
  root: HTMLElement,
  read: () => ProgressWork,
): () => void {
  const slot = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-slot="${NAME}-${name}"]`)!;
  const shell = slot<SVGPathElement>("shell");
  const face = slot("face");
  const room = slot("room");
  const cancel = slot("cancel");
  const text = letters(
    root.querySelector<HTMLElement>('[data-slot="letters"]')!,
  );
  const labels = [...room.querySelectorAll<HTMLElement>("[data-label]")];
  let shown: "label" | "busy" | "done" = "label";

  const shownLabel = () => labels.find((one) => one.dataset.label === shown)!;

  function draw() {
    const style = getComputedStyle(root);
    const moved = (name: string) =>
      Number(style.getPropertyValue(`--rising-bud-${name}`));
    const total = root.offsetWidth;
    const height = cancel.offsetHeight;
    const rest = moved("rest");
    const open = moved("open");
    const bud = moved("bud");
    const mix = (from: number, to: number, by: number) =>
      from + (to - from) * by;

    const start = mix((total - rest) / 2, 0, open);
    const end = mix((total + rest) / 2, total - SHOULDER * height, open);
    const size = mix(BUD_SIZE, 1, bud) * height;
    const middle = mix(
      (total + rest) / 2 - BUD_PLACE * height,
      total - height / 2,
      bud,
    );
    const outline = joinedPills(
      { left: start, width: end - start, height },
      { left: middle - size / 2, width: size, height: size },
      NECK * height,
      style.direction === "rtl" ? total : undefined,
    );
    shell.setAttribute("d", outline);
    face.style.clipPath = `path("${outline}")`;
  }

  /** The button keeps the room of its widest label; the rest is around it. */
  function measure() {
    const widest = Math.max(...labels.map((one) => one.offsetWidth));
    const own = shownLabel().offsetWidth;
    const rest = root.offsetWidth - GROWTH * cancel.offsetHeight - widest + own;
    root.style.setProperty("--rest", String(rest));
    draw();
  }

  function say(label: typeof shown) {
    shown = label;
    text.set(shownLabel().textContent);
    measure();
  }

  text.write(shownLabel().textContent);
  // Other words, as when the page changes its language.
  const rewording = new MutationObserver(() => say(shown));
  rewording.observe(room, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  const measuring = new ResizeObserver(() => {
    measure();
    // The first width is not a change to animate.
    requestAnimationFrame(() => root.setAttribute("data-ready", ""));
  });
  measuring.observe(root);
  const stopDrawing = drawWhileMoving(root, draw);

  const stopWork = progressWork(
    root,
    {
      name: NAME,
      meter: slot("meter"),
      onOpen: () => {
        cancel.inert = false;
        say("busy");
      },
      onDone: () => {
        cancel.inert = true;
        say("done");
      },
      onBack: () => {
        cancel.inert = true;
        say("label");
      },
    },
    read,
  );

  return () => {
    stopWork();
    stopDrawing();
    measuring.disconnect();
    rewording.disconnect();
  };
}
