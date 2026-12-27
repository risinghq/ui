// A button whose label, progress bar and result slide through it in turn. The
// theme's progress-slide-button.css paints the states.
//
// The markup, inside the root:
//   [data-slot="progress-slide-button-control"]  the button; it holds
//     [data-slot="progress-slide-button-label"]    what it does
//     [data-slot="progress-slide-button-done"]     what it did; it holds
//       [data-slot="progress-slide-button-tick"]     the tick's place, and
//       [data-slot="progress-slide-button-word"]     the word after it
//   [data-slot="progress-slide-button-bar"]      the meter, over the button
//   [data-slot="progress-slide-button-status"]   a live region
// progress-work.ts says what the root carries.

import { progressWork, type ProgressWork } from "./progress-work.ts";

const NAME = "progress-slide-button";

/** Starts the button in `root`. Returns the teardown. */
export function progressSlideButton(
  root: HTMLElement,
  read: () => ProgressWork,
): () => void {
  const meter = root.querySelector<HTMLElement>(`[data-slot="${NAME}-bar"]`)!;
  return progressWork(root, { name: NAME, meter }, read);
}
