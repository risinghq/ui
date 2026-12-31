// Written by scripts/vue-from-solid.ts from packages/solid/src/listen-button.tsx.
// Change that file and run `bun run vue`.

// A microphone button with a ring of dashes that ripples while it
// listens. It records nothing itself. Painted by the theme's listen-button.css.

import type { Child } from "./component.ts";
import { given, h, part } from "./part.ts";

import "@risinghq/ui/theme/listen-button.css";

import { useWords } from "./words.ts";

export type ListenButtonProps = {
  /** Whether it listens now. */
  listening: boolean;
  /** Runs when it is pressed, with what it should do. */
  onListeningChange: (listening: boolean) => void;
  /** Names the button, and stays the same. Defaults to "Listen". */
  label?: string;
  /** Replaces the microphone. */
  icon?: Child;
  /** Replaces the cross shown while it listens. */
  stopIcon?: Child;
  disabled?: boolean;
  class?: string;
};

const DASHES = Array.from({ length: 8 }, (_, index) => index);

export const ListenButton = part<ListenButtonProps>(
  "ListenButton",
  {
    props: ["onListeningChange", "label", "icon", "stopIcon"],
    booleans: ["listening", "disabled"],
  },
  (props) => {
    const words = useWords();
    const label = () => props.label ?? words.listen;

    return () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": "listen-button",
          class: props.class,
          "aria-label": label(),
          "aria-pressed": props.listening ? "true" : "false",
          disabled: props.disabled,
          onClick: () => props.onListeningChange(!props.listening),
        },
        [
          h(
            "svg",
            {
              "data-slot": "listen-button-ring",
              viewBox: "-69 -69 138 138",
              "aria-hidden": "true",
            },
            [
              DASHES.map((index) =>
                h("path", {
                  pathLength: "45",
                  d: "M0-64.4A64.4 64.4 0 0 1 45.54-45.54",
                  transform: `rotate(${index * 45 + 90})`,
                  style: { "--index": index },
                }),
              ),
            ],
          ),
          h("span", { "data-slot": "listen-button-disc" }),
          h(
            "span",
            {
              "data-slot": "listen-button-icon",
              "data-of": "rest",
              "aria-hidden": "true",
            },
            [
              given(
                props.icon,
                (icon) => icon,
                () => h(Microphone),
              ),
            ],
          ),
          h(
            "span",
            {
              "data-slot": "listen-button-icon",
              "data-of": "stop",
              "aria-hidden": "true",
            },
            [
              given(
                props.stopIcon,
                (stopIcon) => stopIcon,
                () => h(Cross),
              ),
            ],
          ),
        ],
      );
  },
);

const Microphone = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [
      h("path", {
        fill: "currentColor",
        "stroke-width": "0",
        d: "M12 1a3.9 3.9 0 0 0-3.9 3.9v5.7a3.9 3.9 0 0 0 7.8 0V4.9A3.9 3.9 0 0 0 12 1Z",
      }),
      h("path", {
        d: "M5 9.9v1.6a7 7 0 0 0 14 0V9.9M12 18.5v3.7M7.4 22.2h9.2",
      }),
    ],
  );

const Cross = () =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3.8",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "m5.5 5.5 13 13m0-13-13 13" })],
  );
