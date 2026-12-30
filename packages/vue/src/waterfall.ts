// Written by scripts/vue-from-solid.ts from packages/solid/src/waterfall.tsx.
// Change that file and run `bun run vue`.

// Spans on a shared time axis, such as a trace, a build or a page load. The
// theme's waterfall.css paints them.

import {
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallTick,
  Waterfall as WaterfallRoot,
  visibleWaterfallRows,
  type WaterfallDataItem,
} from "@ui-sdk/vue/waterfall";

import { type Child, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/waterfall.css";
import { Chevron } from "./icons.ts";
import { createMemo, createSignal, given, h, omit, part } from "./part.ts";
import { useWords } from "./words.ts";

/** A span: `value`, `label`, `start`, `duration` and `children`. */
export type Span = WaterfallDataItem;

export type WaterfallColumn = {
  label: string;
  cell: (span: Span) => Child;
};

type Own = {
  items: Span[];
  /** Names the grid for assistive technology. */
  label: string;
  /** The heading over the names. */
  heading?: string;
  /** Cells between the name and the bar, such as a status or a size. */
  columns?: WaterfallColumn[];
  /** Moments to draw a line at, such as the first paint. */
  marks?: { time: number; label: string }[];
  /** The colour of a span's bar, such as "var(--chart-2)". */
  color?: (span: Span) => string | undefined;
  /** The most labels the axis shows. */
  maxTicks?: number;
  /** Times to label on the axis in place of round ones, such as the first of
   * each month on a roadmap. */
  ticks?: { time: number; label: string }[];
};

export type WaterfallProps = Own &
  Omit<PropsOf<typeof WaterfallRoot>, keyof Own | "children">;

export const Waterfall = part<WaterfallProps>(
  "Waterfall",
  {
    props: [
      "items",
      "label",
      "heading",
      "columns",
      "marks",
      "color",
      "maxTicks",
      "ticks",
      "expanded",
      "defaultExpanded",
      "onExpandedChange",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const rest = () =>
      omit(
        props,
        "items",
        "label",
        "heading",
        "columns",
        "marks",
        "color",
        "maxTicks",
        "ticks",
        "expanded",
        "defaultExpanded",
        "onExpandedChange",
      );
    const [own, setOwn] = createSignal(props.defaultExpanded ?? []);
    const expanded = () => props.expanded ?? own();
    const rows = createMemo(() =>
      visibleWaterfallRows(props.items, expanded()),
    );

    return () =>
      h(
        WaterfallRoot,
        {
          ...rest(),
          "aria-label": props.label,
          items: props.items,
          expanded: expanded(),
          onExpandedChange: (next, details) => {
            props.onExpandedChange?.(next, details);
            if (!details.canceled) setOwn(next);
          },
        },
        () => [
          h(WaterfallHeaderRow, null, () => [
            h(WaterfallColumnHeader, null, () => [props.heading ?? words.name]),
            props.columns?.map((column) =>
              h(WaterfallColumnHeader, null, () => [column.label]),
            ),
            h(WaterfallColumnHeader, null, () => [
              given(
                props.ticks,
                (ticks) =>
                  h(WaterfallAxis, null, () => [
                    ticks.map((tick) =>
                      h(WaterfallTick, { time: tick.time }, () => [tick.label]),
                    ),
                  ]),
                () => h(WaterfallAxis, { maxTicks: props.maxTicks }),
              ),
              props.marks?.map((mark) =>
                h(WaterfallMark, { time: mark.time }, () => [
                  h("span", { class: "ui-visually-hidden" }, [mark.label]),
                ]),
              ),
            ]),
          ]),
          rows().map((row) =>
            h(
              WaterfallRow,
              {
                key: row.item.value,
                value: row.item.value,
                style: { "--waterfall-color": props.color?.(row.item) },
              },
              () => [
                h(WaterfallRowHeader, null, () => [
                  row.item.children?.length
                    ? h(WaterfallIndicator, null, () => [h(Chevron)])
                    : null,
                  h("span", null, [row.item.label]),
                ]),
                props.columns?.map((column) =>
                  h(WaterfallCell, null, () => [column.cell(row.item)]),
                ),
                h(WaterfallBar, null),
              ],
            ),
          ),
        ],
      );
  },
);
