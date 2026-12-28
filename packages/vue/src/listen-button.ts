// Written by scripts/vue-from-solid.ts from packages/solid/src/listen-button.tsx.
// Change that file and run `bun run vue`.

// A microphone button with a ring of dashes that swell in turn while it
// listens. It records nothing itself. Painted by the theme's listen-button.css.

import { component, type Child } from "./component.ts";
import { h } from "./part.ts";

import "@risinghq/ui/theme/listen-button.css";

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

export const ListenButton = component<ListenButtonProps>(
  (props) => {
    const label = () => props.label ?? "Listen";

    return h(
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
            viewBox: "0 0 142 142",
            "aria-hidden": "true",
          },
          [
            DASHES.map((index) =>
              h("path", {
                pathLength: "45",
                d: "M45.9 10.4A65.6 65.6 0 0 1 96.1 10.4",
                transform: `rotate(${index * 45} 71 71)`,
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
          [props.icon ? props.icon : h(Microphone)],
        ),
        h(
          "span",
          {
            "data-slot": "listen-button-icon",
            "data-of": "stop",
            "aria-hidden": "true",
          },
          [props.stopIcon ? props.stopIcon : h(Cross)],
        ),
      ],
    );
  },
  ["listening", "disabled"],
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
        d: "M12 1.5a4.3 4.3 0 0 0-4.3 4.3v5.8a4.3 4.3 0 0 0 8.6 0V5.8A4.3 4.3 0 0 0 12 1.5Z",
      }),
      h("path", { d: "M4.6 11.8a7.4 7.4 0 0 0 14.8 0M12 19.2v3" }),
    ],
  );

const Cross = () =>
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
    [h("path", { d: "m5.5 5.5 13 13m0-13-13 13" })],
  );
