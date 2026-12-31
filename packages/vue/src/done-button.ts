// Written by scripts/vue-from-solid.ts from packages/solid/src/done-button.tsx.
// Change that file and run `bun run vue`.

// A button that marks something as done, and then grows a way to undo it.
// Painted by the theme's done-button.css and run by @risinghq/ui/done-button.

import { doneButton, type DoneButtonControl } from "@risinghq/ui/done-button";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/done-button.css";

import { useWords } from "./words.ts";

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

export const DoneButton = part<DoneButtonProps>(
  "DoneButton",
  {
    props: ["onDoneChange", "label", "doneLabel", "undoLabel", "undoneLabel"],
    booleans: ["done", "defaultDone", "disabled"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const [own, setOwn] = createSignal((() => props.defaultDone ?? false)());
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
      control = el && (() => doneButton(el, work))();
      return () => control?.stop();
    });
    createEffect(work, () => control?.update());

    return () =>
      h(
        "span",
        {
          "data-slot": "done-button",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "svg",
            { "data-slot": "done-button-picture", "aria-hidden": "true" },
            [h("path", { "data-slot": "done-button-shell" })],
          ),
          h(
            "span",
            { "data-slot": "done-button-face", "aria-hidden": "true" },
            [
              h("i", { "data-slot": "done-button-tint" }),
              h("i", { "data-slot": "done-button-wash" }),
              h("span", { "data-slot": "done-button-first" }, [
                h(Tick),
                h("span", { "data-slot": "done-button-words" }, [
                  h("span", null, [label()]),
                  h("span", null, [doneLabel()]),
                ]),
              ]),
              h("span", { "data-slot": "done-button-second" }, [
                h(Back),
                h("span", null, [undoLabel()]),
              ]),
            ],
          ),
          h(
            "span",
            { "data-slot": "done-button-kept", "aria-hidden": "true" },
            [h(Tick), h("span", null, [doneLabel()])],
          ),
          h(
            "button",
            { type: "button", "data-slot": "done-button-undo", inert: true },
            [h(Back), h("span", null, [undoLabel()])],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "done-button-mark",
              disabled: props.disabled,
            },
            [h(Tick), h("span", null, [label()])],
          ),
          h("span", {
            "data-slot": "done-button-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);

const Tick = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "4.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "m3 14 5.5 6.5L21 3.5" })],
  );

const Back = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "M8.5 2.5 2.5 8.5l6 6M3 8.5h12.5a6 6 0 0 1 0 12H10" })],
  );
