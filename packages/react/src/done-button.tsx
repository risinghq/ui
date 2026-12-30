// A button that marks something as done, and then grows a way to undo it.
// Painted by the theme's done-button.css and run by @risinghq/ui/done-button.

import { doneButton, type DoneButtonControl } from "@risinghq/ui/done-button";

import "@risinghq/ui/theme/done-button.css";
import { useEffect, useRef, useState } from "react";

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
  className?: string;
};

export function DoneButton(props: DoneButtonProps) {
  const words = useWords();
  const {
    done,
    defaultDone = false,
    onDoneChange,
    label = words.markDone,
    doneLabel = words.done,
    undoLabel = words.undo,
    undoneLabel = words.notDone,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const control = useRef<DoneButtonControl>(null);
  const [own, setOwn] = useState(defaultDone);
  const isDone = done ?? own;
  const onChange = (next: boolean) => {
    setOwn(next);
    onDoneChange?.(next);
  };
  const work = useRef({ isDone, onChange, doneLabel, undoneLabel });

  useEffect(() => {
    work.current = { isDone, onChange, doneLabel, undoneLabel };
    control.current?.update();
  });
  useEffect(() => {
    control.current = doneButton(root.current!, () => work.current);
    return () => control.current?.stop();
  }, []);

  return (
    <span data-slot="done-button" className={className} ref={root}>
      <svg data-slot="done-button-picture" aria-hidden="true">
        <path data-slot="done-button-shell" />
      </svg>
      <span data-slot="done-button-face" aria-hidden="true">
        <i data-slot="done-button-tint" />
        <i data-slot="done-button-wash" />
        <span data-slot="done-button-first">
          <Tick />
          <span data-slot="done-button-words">
            <span>{label}</span>
            <span>{doneLabel}</span>
          </span>
        </span>
        <span data-slot="done-button-second">
          <Back />
          <span>{undoLabel}</span>
        </span>
      </span>
      <span data-slot="done-button-kept" aria-hidden="true">
        <Tick />
        <span>{doneLabel}</span>
      </span>
      <button type="button" data-slot="done-button-undo" inert>
        <Back />
        <span>{undoLabel}</span>
      </button>
      <button type="button" data-slot="done-button-mark" disabled={disabled}>
        <Tick />
        <span>{label}</span>
      </button>
      <span
        data-slot="done-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}

const Tick = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="4.4"
    strokeLinecap="round"
    strokeLinejoin="round"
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
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 2.5 2.5 8.5l6 6M3 8.5h12.5a6 6 0 0 1 0 12H10" />
  </svg>
);
