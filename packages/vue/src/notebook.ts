// Written by scripts/vue-from-solid.ts from packages/solid/src/notebook.tsx.
// Change that file and run `bun run vue`.

// An open book whose pages turn by a press, a swipe or the arrow keys. Painted
// by the theme's notebook.css and run by @risinghq/ui/notebook.

import { notebook, type Notebook as Handle } from "@risinghq/ui/notebook";

import { component, type Child } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/notebook.css";

export type NotebookProps = {
  /** Names the book, such as "Diary". */
  label: string;
  /** Draws each page. An odd number gets an empty last page. */
  pages: (() => Child)[];
  /** The pair of pages that is open, counted from 0. */
  spread?: number;
  /** The pair that is open at the start. */
  defaultSpread?: number;
  /** Runs with the pair of pages that a turn opens. */
  onSpreadChange?: (spread: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  /** Says which pages are open. Defaults to "Pages 3 and 4 of 8". */
  status?: (left: number, count: number) => string;
  class?: string;
};

type Page = () => Child;

const pagesOpen = (left: number, count: number) =>
  `Pages ${left} and ${left + 1} of ${count}`;

export const Notebook = part<NotebookProps>(
  "Notebook",
  {
    props: [
      "label",
      "pages",
      "spread",
      "defaultSpread",
      "onSpreadChange",
      "previousLabel",
      "nextLabel",
      "status",
    ],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    let handle: Handle | undefined;
    const pages = createMemo<(Page | undefined)[]>(() =>
      props.pages.length % 2 ? [...props.pages, undefined] : props.pages,
    );
    const leaves = createMemo(() =>
      Array.from({ length: pages().length / 2 - 1 }, (_, index) => ({
        index,
        front: pages()[index * 2 + 1],
        back: pages()[index * 2 + 2],
      })),
    );
    const first = (() => props.spread ?? props.defaultSpread ?? 0)();

    createEffect(
      () => [root(), leaves()] as const,
      ([el]) => {
        if (!el) return;
        handle = notebook(el, () => ({
          status: props.status ?? pagesOpen,
          onSpreadChange: (spread) => props.onSpreadChange?.(spread),
        }));
        return () => handle?.stop();
      },
    );
    createEffect(
      () => props.spread,
      (spread) => {
        if (spread !== undefined) handle?.set(spread);
      },
    );

    return () =>
      h(
        "div",
        {
          "data-slot": "notebook",
          role: "group",
          "aria-label": props.label,
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h("span", { "data-slot": "notebook-cover" }),
          h("span", { "data-slot": "notebook-ribbon" }),
          h("div", { "data-slot": "notebook-book" }, [
            h("div", { "data-slot": "notebook-page" }, [pages()[0]?.()]),
            leaves().map((leaf) =>
              h(
                "div",
                {
                  "data-slot": "notebook-leaf",
                  "data-turned": leaf.index < first ? "" : undefined,
                  style: { "--index": leaf.index, "--count": leaves().length },
                },
                [
                  h("div", { "data-slot": "notebook-page" }, [leaf.front?.()]),
                  h("div", { "data-slot": "notebook-page" }, [leaf.back?.()]),
                ],
              ),
            ),
            h("div", { "data-slot": "notebook-page" }, [pages().at(-1)?.()]),
          ]),
          h(
            "button",
            {
              type: "button",
              "data-slot": "notebook-turn",
              "data-by": "-1",
              "aria-label": props.previousLabel ?? "Previous pages",
            },
            [h(Chevron, { d: "m15 5-7 7 7 7" })],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "notebook-turn",
              "data-by": "1",
              "aria-label": props.nextLabel ?? "Next pages",
            },
            [h(Chevron, { d: "m9 5 7 7-7 7" })],
          ),
          h("span", { "data-slot": "visually-hidden" }, [
            h("span", { "data-slot": "notebook-status", role: "status" }),
          ]),
        ],
      );
  },
);

const Chevron = component<{ d: string }>((props) =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: props.d })],
  ),
);
