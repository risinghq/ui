// A button whose label, progress bar and result slide through it in turn.
// Painted by the theme's progress-slide-button.css and run by
// @risinghq/ui/progress-slide-button.

import { progressSlideButton } from "@risinghq/ui/progress-slide-button";

import "@risinghq/ui/theme/progress-slide-button.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal } from "solid-js";

import { useWords } from "./words.tsx";

export type ProgressSlideButtonProps = {
  /** What the button does, such as "Back up". */
  label: string;
  /** Read out while it works, such as "Backing up". */
  busyLabel: string;
  /** Shown beside the tick when the work ends. Defaults to "Done". */
  doneLabel?: string;
  /** Read out when the work fails. Defaults to "Failed". */
  failedLabel?: string;
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles.
   */
  action: (report: (percent: number) => void) => Promise<unknown>;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** For work that cannot say how far it is. */
  indeterminate?: boolean;
  disabled?: boolean;
  class?: string;
};

export function ProgressSlideButton(
  props: ProgressSlideButtonProps,
): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    busyLabel: props.busyLabel,
    doneLabel: props.doneLabel ?? words.done,
    failedLabel: props.failedLabel ?? words.failed,
    indeterminate: props.indeterminate,
  }));
  createEffect(root, (el) => (el ? progressSlideButton(el, work) : undefined));

  return (
    <span data-slot="progress-slide-button" class={props.class} ref={setRoot}>
      <button
        type="button"
        data-slot="progress-slide-button-control"
        aria-label={props.label}
        disabled={props.disabled}
      >
        <span data-slot="progress-slide-button-label">{props.label}</span>
        <span data-slot="progress-slide-button-done" aria-hidden="true">
          <span data-slot="progress-slide-button-tick">
            <svg viewBox="0 0 24 24">
              <path d="m8 12.4 2.9 3.2 5-7.1" />
            </svg>
          </span>
          <span data-slot="progress-slide-button-word">
            {props.doneLabel ?? words.done}
          </span>
        </span>
      </button>
      <span data-slot="progress-slide-button-bar" aria-hidden="true">
        <span data-slot="progress-slide-button-fill" />
      </span>
      <span
        data-slot="progress-slide-button-status"
        role="status"
        class="ui-visually-hidden"
      />
    </span>
  );
}
