// Written by scripts/vue-from-solid.ts from packages/solid/src/ink.tsx.
// Change that file and run `bun run vue`.

// An endless sheet to write on by hand, with a pen, a mouse or a finger. Painted
// by the theme's ink.css and run by @risinghq/ui/ink.

import {
  ink,
  INK_ACTIONS,
  INK_LABELS,
  INK_TOOLS,
  INK_ZOOM_IN,
  INK_ZOOM_OUT,
  type InkLabels,
  type InkStroke,
} from "@risinghq/ui/ink";

import { component, drawn, type Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/ink.css";

export type { InkLabels, InkStroke } from "@risinghq/ui/ink";

export type InkProps = {
  /** What the sheet is for, such as "Working for question 3". */
  label: string;
  /** What the sheet shows first. Mount a new sheet to show another drawing. */
  defaultValue?: InkStroke[];
  /** Receives every stroke after each change, as plain data to save. */
  onValueChange?: (strokes: InkStroke[]) => void;
  /** The names of the buttons, for another language. */
  labels?: Partial<InkLabels>;
  /** Lets the sheet's keys work from anywhere on the page, for its main sheet. */
  pageKeys?: boolean;
  /** The caller's own buttons, after the sheet's. Give each `data-slot="ink-action"`. */
  actions?: Child;
  /** Printed on the paper: ink goes over it, and nothing moves or erases it. */
  children?: Child;
  class?: string;
};

const Icon = component<{ path: string }>((props) => {
  return h(
    "svg",
    {
      viewBox: "0 0 16 16",
      width: "18",
      height: "18",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: props.path })],
  );
});

export const Ink = part<InkProps>(
  "Ink",
  {
    props: ["label", "defaultValue", "onValueChange", "labels", "actions"],
    booleans: ["pageKeys"],
  },
  (props, { slots }) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const print = () => drawn(slots, "default");
    const name = (tool: keyof InkLabels) =>
      props.labels?.[tool] ?? INK_LABELS[tool];
    createEffect(root, (el) =>
      el
        ? ink(el, {
            strokes: (() => props.defaultValue)(),
            onChange: (strokes) => props.onValueChange?.(strokes),
            pageKeys: (() => props.pageKeys)(),
          })
        : undefined,
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "ink",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h("div", { "data-slot": "ink-bar" }, [
            INK_TOOLS.map(([tool, key, path]) =>
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "ink-tool",
                  "data-tool": tool,
                  "aria-label": name(tool),
                  "aria-keyshortcuts": key,
                  title: `${name(tool)} (${key})`,
                },
                [h(Icon, { path })],
              ),
            ),
            INK_ACTIONS.map(([action, path]) =>
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "ink-action",
                  "data-action": action,
                  "aria-label": name(action),
                  title: name(action),
                },
                [h(Icon, { path })],
              ),
            ),
            props.actions,
          ]),
          h("div", { "data-slot": "ink-view" }, [
            print() ? h("div", { "data-slot": "ink-print" }, [print()]) : null,
            h("canvas", {
              "data-slot": "ink-canvas",
              tabindex: "0",
              role: "img",
              "aria-label": props.label,
            }),
            h("div", { "data-slot": "ink-zoom" }, [
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "ink-action",
                  "data-action": "zoomOut",
                  "aria-label": name("zoomOut"),
                  title: name("zoomOut"),
                },
                [h(Icon, { path: INK_ZOOM_OUT })],
              ),
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "ink-action",
                  "data-action": "showAll",
                  title: name("showAll"),
                },
                "100%",
              ),
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "ink-action",
                  "data-action": "zoomIn",
                  "aria-label": name("zoomIn"),
                  title: name("zoomIn"),
                },
                [h(Icon, { path: INK_ZOOM_IN })],
              ),
            ]),
          ]),
        ],
      );
  },
);
