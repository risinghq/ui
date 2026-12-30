// Written by scripts/vue-from-solid.ts from packages/solid/src/title-bar.tsx.
// Change that file and run `bun run vue`.

// A bar that names what is open, and whose last button parts into actions.
// Painted by the theme's title-bar.css and run by @risinghq/ui/title-bar.

import { titleBar } from "@risinghq/ui/title-bar";

import { component, type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/title-bar.css";

import { useWords } from "./words.ts";

export type TitleBarAction = {
  value: string;
  /** Names the button, which shows only its icon. */
  label: string;
  /** Draws an <svg>. */
  icon: () => Child;
};

export type TitleBarProps = {
  title: string;
  /** A second line under the title. */
  detail?: string;
  /** Draws the picture before the title, such as an <img>. */
  picture?: () => Child;
  /** Up to three. */
  actions: TitleBarAction[];
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
  /** Shows a way back at the start, and runs when it is pressed. */
  onBack?: () => void;
  backLabel?: string;
  /** Names the button that shows and hides the actions. */
  moreLabel?: string;
  class?: string;
};

export const TitleBar = part<TitleBarProps>(
  "TitleBar",
  {
    props: [
      "title",
      "detail",
      "picture",
      "actions",
      "onSelect",
      "onBack",
      "backLabel",
      "moreLabel",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    const work = createMemo(() => ({ onSelect: props.onSelect }));
    createEffect(
      () => [root(), props.actions, !props.onBack] as const,
      ([el]) => (el ? titleBar(el, work) : undefined),
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "title-bar",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "svg",
            { "data-slot": "title-bar-picture", "aria-hidden": "true" },
            [
              h("path", { "data-slot": "title-bar-edge" }),
              h("path", { "data-slot": "title-bar-ground" }),
            ],
          ),
          props.onBack
            ? h(
                "button",
                {
                  type: "button",
                  "data-slot": "title-bar-back",
                  "aria-label": props.backLabel ?? words.back,
                  onClick: () => props.onBack?.(),
                },
                [h(Line, { d: "m15 5-7 7 7 7" })],
              )
            : null,
          h("div", { "data-slot": "title-bar-subject" }, [
            props.picture
              ? h("span", { "data-slot": "title-bar-cover" }, [
                  props.picture?.(),
                ])
              : null,
            h("span", { "data-slot": "title-bar-text" }, [
              h("span", { "data-slot": "title-bar-title" }, [props.title]),
              props.detail
                ? h("span", { "data-slot": "title-bar-detail" }, [props.detail])
                : null,
            ]),
          ]),
          props.actions.map((action, index) =>
            h(
              "button",
              {
                type: "button",
                "data-slot": "title-bar-action",
                "data-value": action.value,
                "aria-label": action.label,
                style: { "--place": props.actions.length - index },
                inert: true,
              },
              [action.icon()],
            ),
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "title-bar-more",
              "aria-label": props.moreLabel ?? words.actions,
              "aria-expanded": "false",
            },
            [
              h(Line, { d: "M5 12h.01M12 12h.01M19 12h.01" }),
              h(Line, { d: "m6 6 12 12M18 6 6 18" }),
            ],
          ),
        ],
      );
  },
);

const Line = component<{ d: string }>((props) =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: props.d })],
  ),
);
