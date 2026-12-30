// Written by scripts/vue-from-solid.ts from packages/solid/src/phone.tsx.
// Change that file and run `bun run vue`.

// A phone drawn in CSS, around an app or a picture of one. Painted by the
// theme's phone.css.

import { type CSSProperties } from "vue";

import { component, type Child } from "./component.ts";
import { h } from "./part.ts";

import "@risinghq/ui/theme/phone.css";

export type PhoneProps = {
  /** What is on the screen. It fills the screen, under the status bar. */
  children?: Child;
  /** The time in the status bar. */
  time?: string;
  /** The colour of the status bar: "light" over a dark screen. */
  tone?: "dark" | "light";
  /** The page is this app: on a real phone the frame goes, and the app fills
   * the window. */
  app?: boolean;
  class?: string;
  style?: CSSProperties;
};

export const Phone = component<PhoneProps>(
  (props, { slots }) => {
    return h(
      "div",
      {
        "data-slot": "phone",
        "data-tone": props.tone ?? "dark",
        "data-app": props.app ? "" : undefined,
        class: props.class,
        style: props.style,
      },
      [
        h("div", { "data-slot": "phone-frame" }, [
          h("div", { "data-slot": "phone-screen" }, [
            h("div", { "data-slot": "phone-content" }, [slots.default?.()]),
            h("div", { "data-slot": "phone-status", "aria-hidden": "true" }, [
              h("span", null, [props.time ?? "9:41"]),
              h(
                "svg",
                {
                  "data-slot": "phone-signs",
                  viewBox: "0 0 57 13",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.5",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                },
                [
                  h("path", {
                    d: "M.8 11.4h0M4.1 9.6v1.8M7.4 7.2v4.2M10.7 4.6v6.8M14 1.8v9.6",
                  }),
                  h("path", {
                    d: "M20.2 4.8a9 9 0 0 1 12.4 0M22.5 7.3a5.8 5.8 0 0 1 7.8 0M24.7 9.6a2.7 2.7 0 0 1 3.4 0M26.4 11.6h0",
                  }),
                  h("rect", {
                    x: "42",
                    y: "2.4",
                    width: "11",
                    height: "8.4",
                    rx: "2",
                  }),
                  h("path", {
                    d: "M44.9 5.2v2.8M47.5 5.2v2.8M50.1 5.2v2.8M55.9 5.6v2",
                  }),
                ],
              ),
            ]),
            h("div", { "data-slot": "phone-island" }),
            h("div", { "data-slot": "phone-home" }),
          ]),
        ]),
      ],
    );
  },
  ["app"],
);
