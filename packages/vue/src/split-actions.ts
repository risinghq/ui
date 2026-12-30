// Written by scripts/vue-from-solid.ts from packages/solid/src/split-actions.tsx.
// Change that file and run `bun run vue`.

// Two buttons, each of which opens into two choices and a way back. Painted by
// the theme's split-actions.css and run by @risinghq/ui/split-actions.

import { splitActions } from "@risinghq/ui/split-actions";

import { type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/split-actions.css";

import { useWords } from "./words.ts";

export type SplitActionsOption = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon?: () => Child;
};

export type SplitAction = {
  label: string;
  /** Draws an <svg>, shown on a round ground. */
  icon: () => Child;
  /** The ground under the icon. Defaults to the accent. */
  color?: string;
  options: [SplitActionsOption, SplitActionsOption];
};

export type SplitActionsProps = {
  /** Names the group, such as "Move money". */
  label: string;
  actions: [SplitAction, SplitAction];
  /** Runs with the value of the choice that was pressed. */
  onSelect: (value: string) => void;
  /** Names the button that goes back. Defaults to "Back". */
  backLabel?: string;
  class?: string;
};

export const SplitActions = part<SplitActionsProps>(
  "SplitActions",
  { props: ["label", "actions", "onSelect", "backLabel"], booleans: [] },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({ onSelect: props.onSelect }));
    createEffect(root, (el) => (el ? splitActions(el, work) : undefined));

    const Back = () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": "split-actions-back",
          "aria-label": props.backLabel ?? words.back,
        },
        [h(Cross)],
      );
    const Options = (row: { of: SplitAction }) =>
      row.of.options.map((option) =>
        h(
          "button",
          {
            type: "button",
            "data-slot": "split-actions-option",
            "data-value": option.value,
          },
          [option.icon?.(), h("span", null, [option.label])],
        ),
      );

    return () =>
      h(
        "span",
        {
          "data-slot": "split-actions",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "svg",
            { "data-slot": "split-actions-picture", "aria-hidden": "true" },
            [h("path", { "data-slot": "split-actions-shell" })],
          ),
          h("span", { "data-slot": "split-actions-row", "data-of": "rest" }, [
            props.actions.map((action) =>
              h(
                "button",
                { type: "button", "data-slot": "split-actions-trigger" },
                [
                  h(
                    "span",
                    {
                      "data-slot": "split-actions-icon",
                      style: { "--split-actions-color": action.color },
                    },
                    [action.icon()],
                  ),
                  h("span", null, [action.label]),
                ],
              ),
            ),
          ]),
          h(
            "span",
            {
              "data-slot": "split-actions-row",
              "data-of": "first",
              role: "group",
              "aria-label": props.actions[0].label,
              inert: true,
            },
            [Options({ of: props.actions[0] }), Back()],
          ),
          h(
            "span",
            {
              "data-slot": "split-actions-row",
              "data-of": "second",
              role: "group",
              "aria-label": props.actions[1].label,
              inert: true,
            },
            [Back(), Options({ of: props.actions[1] })],
          ),
        ],
      );
  },
);

const Cross = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "4",
      "stroke-linecap": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "m4 4 16 16M20 4 4 20" })],
  );
