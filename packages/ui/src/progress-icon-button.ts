// A round icon button with a ring of progress around it, then a tick. The
// theme's progress-icon-button.css paints the states.
//
// The markup, inside the root:
//   [data-slot="progress-icon-button-ring"]     an <svg>, the meter
//   [data-slot="progress-icon-button-control"]  the button; it holds
//     [data-slot="progress-icon-button-icon"]     the icon
//     [data-slot="progress-icon-button-disc"]     the tick, and the dots
//   [data-slot="progress-icon-button-status"]   a live region
// progress-work.ts says what the root carries.

import { burst, clearBurst } from "./burst.ts";
import { progressWork, type ProgressWork } from "./progress-work.ts";

const NAME = "progress-icon-button";

/** Starts the button in `root`. Returns the teardown. */
export function progressIconButton(
  root: HTMLElement,
  read: () => ProgressWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="${NAME}-${name}"]`)!;
  const disc = slot("disc");

  return progressWork(
    root,
    {
      name: NAME,
      meter: slot("ring"),
      onDone: () =>
        burst(disc, getComputedStyle(root).getPropertyValue(`--${NAME}-dots`)),
      onRest: () => clearBurst(disc),
    },
    read,
  );
}
