// A button that becomes the progress bar of what it started, then a tick.
// Painted by the theme's progress-button.css and run by
// @risinghq/ui/progress-button.

import { labelParts, progressButton } from "@risinghq/ui/progress-button";

import "@risinghq/ui/theme/burst.css";
import "@risinghq/ui/theme/progress-button.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal } from "solid-js";

import { useWords } from "./words.tsx";

export type ProgressButtonProps = {
  /** What the button does, such as "Update". */
  label: string;
  /** While it works, such as "Updating". The letters both share stay put. */
  busyLabel: string;
  /** Read out when the work ends. Defaults to "Done". */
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
  /** For work that cannot say how far it is: no number, and a moving bar. */
  indeterminate?: boolean;
  /** Where the button sits along the bar it opens into. Defaults to center. */
  align?: "start" | "center" | "end";
  disabled?: boolean;
  class?: string;
};

export function ProgressButton(props: ProgressButtonProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const parts = createMemo(() => labelParts(props.label, props.busyLabel));
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    busyLabel: props.busyLabel,
    doneLabel: props.doneLabel ?? words.done,
    failedLabel: props.failedLabel ?? words.failed,
    indeterminate: props.indeterminate,
  }));
  createEffect(root, (el) => (el ? progressButton(el, work) : undefined));

  return (
    <span
      data-slot="progress-button"
      data-align={props.align}
      class={props.class}
      ref={setRoot}
    >
      <button
        type="button"
        data-slot="progress-button-control"
        disabled={props.disabled}
      >
        <span>{props.label}</span>
      </button>
      <span data-slot="progress-button-shape" aria-hidden="true">
        <span data-slot="progress-button-fill" />
        <span data-slot="progress-button-disc">
          <svg data-slot="progress-button-tick" viewBox="0 0 24 24">
            <path d="m8.35 12.3 2.7 3 4.45-6.6" />
          </svg>
        </span>
      </span>
      <span data-slot="progress-button-text" dir="auto" aria-hidden="true">
        <span>{parts().stem}</span>
        <span data-slot="progress-button-tail">
          <span data-slot="progress-button-from">{parts().from}</span>
          <For each={parts().to}>
            {(letter, i) => (
              <span
                data-slot="progress-button-letter"
                style={{ "--index": i() }}
              >
                {letter}
              </span>
            )}
          </For>
        </span>
        <span data-slot="progress-button-value" />
      </span>
      <span
        data-slot="progress-button-status"
        role="status"
        class="ui-visually-hidden"
      />
    </span>
  );
}
