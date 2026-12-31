// One button for work of several steps, such as "Update", "Install",
// "Restart". Each press runs the step it names and shows its progress inside,
// as a percentage or as a ring. Then the button names the next step. The
// theme's progress-steps-button.css paints the states.
//
// The markup, inside the root:
//   [data-slot="progress-steps-button-control"]  the button; it holds one
//     [data-slot="progress-steps-button-size"]     per label, for its width
//   [data-slot="progress-steps-button-meter"]    what the button shows
//     [data-slot="letters"]                        drawn by letters.ts
//     [data-slot="progress-steps-button-ring"]     an <svg>
//   [data-slot="progress-steps-button-status"]   a live region
// progress-work.ts says what the root carries. Here it also has data-ready
// once measured, --width, and data-ring while the ring shows.

import { letters } from "./letters.ts";
import { progressWork, type ProgressWork } from "./progress-work.ts";

const NAME = "progress-steps-button";

export type ProgressStep = {
  /** What a press does, such as "Install". */
  label: string;
  /** Read out while the step runs, such as "Installing". */
  busyLabel: string;
  /** Read out when it ends. Defaults to the next step's label. */
  doneLabel?: string;
  /**
   * Starts the step. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: ProgressWork["action"];
  /** How the progress shows. Defaults to "percent". */
  show?: "percent" | "ring";
  /** The step cannot say how far it is. It shows a ring that turns. */
  indeterminate?: boolean;
};

export type ProgressSteps = {
  steps: readonly ProgressStep[];
  /** Read out when a step fails. */
  failedLabel: string;
  /** Runs when a step fails, after the button is back at that step. */
  onError?: (error: unknown) => void;
  /** Runs when the button moves to a step, with its place in `steps`. */
  onStep?: (index: number) => void;
};

/**
 * Starts the button in `root`. `read` returns the steps as they are now.
 * After the last step comes the first. Returns the teardown.
 */
export function progressStepsButton(
  root: HTMLElement,
  read: () => ProgressSteps,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="${NAME}-${name}"]`)!;
  const control = slot("control");
  const text = letters(
    root.querySelector<HTMLElement>('[data-slot="letters"]')!,
  );
  let at = 0;

  const step = () => read().steps[at]!;
  const usesRing = () =>
    step().show === "ring" || step().indeterminate === true;
  const nextOf = (index: number) => (index + 1) % read().steps.length;

  function fit() {
    const sizes = control.querySelectorAll<HTMLElement>(
      `[data-slot="${NAME}-size"]`,
    );
    root.style.setProperty("--width", `${sizes[at]!.offsetWidth}px`);
  }

  function showStep() {
    root.removeAttribute("data-ring");
    // The next ring starts empty. This one empties once it is out of sight.
    root.style.setProperty("--value", "0");
    control.setAttribute("aria-label", step().label);
    fit();
  }

  // It also runs when a label changes, for its width is a new one.
  const measuring = new ResizeObserver(() => {
    fit();
    if (root.dataset.state) return;
    control.setAttribute("aria-label", step().label);
    if (root.hasAttribute("data-ready")) text.set(step().label);
    else text.write(step().label);
    root.setAttribute("data-ready", "");
  });
  for (const size of control.children) measuring.observe(size);

  const stop = progressWork(
    root,
    {
      name: NAME,
      hold: "500ms",
      meter: slot("meter"),
      onOpen() {
        if (usesRing()) root.setAttribute("data-ring", "");
        else text.set("0%");
      },
      onProgress(percent) {
        // The number stops one short until the work has ended.
        if (!usesRing()) text.set(`${Math.min(Math.floor(percent), 99)}%`);
      },
      onDone() {
        if (!usesRing()) text.set("100%");
      },
      onBack(isDone) {
        const wasRing = usesRing();
        if (isDone) at = nextOf(at);
        // Behind the ring the label is out of sight, so it need not move.
        if (wasRing) text.write(step().label);
        else text.set(step().label);
        showStep();
        if (isDone) read().onStep?.(at);
      },
    },
    () => ({
      ...step(),
      doneLabel: step().doneLabel ?? read().steps[nextOf(at)]!.label,
      failedLabel: read().failedLabel,
      onError: read().onError,
    }),
  );

  return () => {
    measuring.disconnect();
    stop();
    root.removeAttribute("data-ready");
    root.removeAttribute("data-ring");
  };
}
