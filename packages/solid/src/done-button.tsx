// A button that marks something as done, and then grows a way to undo it.
// Painted by the theme's done-button.css and run by @risinghq/ui/done-button.

import { doneButton, type DoneButtonControl } from "@risinghq/ui/done-button";

import "@risinghq/ui/theme/done-button.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, untrack } from "solid-js";

import { useWords } from "./words.tsx";

export type DoneButtonProps = {
  done?: boolean;
  /** What it is at the start. Defaults to false. */
  defaultDone?: boolean;
  onDoneChange?: (done: boolean) => void;
  /** At rest. Defaults to "Mark as done". */
  label?: string;
  /** Once marked, and read out then. Defaults to "Done". */
  doneLabel?: string;
  /** On the button that goes back. Defaults to "Undo". */
  undoLabel?: string;
  /** Read out after an undo. Defaults to "Not done". */
  undoneLabel?: string;
  disabled?: boolean;
  class?: string;
};

export function DoneButton(props: DoneButtonProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultDone ?? false));
  const label = () => props.label ?? words.markDone;
  const doneLabel = () => props.doneLabel ?? words.done;
  const undoLabel = () => props.undoLabel ?? words.undo;
  const work = createMemo(() => ({
    isDone: props.done ?? own(),
    onChange: (isDone: boolean) => {
      setOwn(isDone);
      props.onDoneChange?.(isDone);
    },
    doneLabel: doneLabel(),
    undoneLabel: props.undoneLabel ?? words.notDone,
  }));
  let control: DoneButtonControl | undefined;
  createEffect(root, (el) => {
    // The effect below brings each later change.
    control = el && untrack(() => doneButton(el, work));
    return () => control?.stop();
  });
  createEffect(work, () => control?.update());

  return (
    <span data-slot="done-button" class={props.class} ref={setRoot}>
      <svg data-slot="done-button-picture" aria-hidden="true">
        <path data-slot="done-button-shell" />
      </svg>
      <span data-slot="done-button-face" aria-hidden="true">
        <i data-slot="done-button-tint" />
        <i data-slot="done-button-wash" />
        <span data-slot="done-button-first">
          <Tick />
          <span data-slot="done-button-words">
            <span>{label()}</span>
            <span>{doneLabel()}</span>
          </span>
        </span>
        <span data-slot="done-button-second">
          <Back />
          <span>{undoLabel()}</span>
        </span>
      </span>
      <span data-slot="done-button-kept" aria-hidden="true">
        <Tick />
        <span>{doneLabel()}</span>
      </span>
      <button type="button" data-slot="done-button-undo" inert>
        <Back />
        <span>{undoLabel()}</span>
      </button>
      <button
        type="button"
        data-slot="done-button-mark"
        disabled={props.disabled}
      >
        <Tick />
        <span>{label()}</span>
      </button>
      <span
        data-slot="done-button-status"
        role="status"
        class="ui-visually-hidden"
      />
    </span>
  );
}

const Tick = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="4.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="m3 14 5.5 6.5L21 3.5" />
  </svg>
);

const Back = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 2.5 2.5 8.5l6 6M3 8.5h12.5a6 6 0 0 1 0 12H10" />
  </svg>
);
