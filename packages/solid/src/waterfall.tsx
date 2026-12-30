// Spans on a shared time axis, such as a trace, a build or a page load. The
// theme's waterfall.css paints them.

import type { ComponentProps, JSX } from "@solidjs/web";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/waterfall.css";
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
} from "@ui-sdk/solid/waterfall";
import { For, Show, createMemo, createSignal, omit } from "solid-js";

import { Chevron } from "./icons.tsx";
import { useWords } from "./words.tsx";

/** A span: `value`, `label`, `start`, `duration` and `children`. */
export type Span = WaterfallDataItem;

export type WaterfallColumn = {
  label: string;
  cell: (span: Span) => JSX.Element;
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
  Omit<ComponentProps<typeof WaterfallRoot>, keyof Own | "children">;

export function Waterfall(props: WaterfallProps) {
  const words = useWords();
  const rest = omit(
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
  const rows = createMemo(() => visibleWaterfallRows(props.items, expanded()));

  return (
    <WaterfallRoot
      {...rest}
      aria-label={props.label}
      items={props.items}
      expanded={expanded()}
      onExpandedChange={(next, details) => {
        props.onExpandedChange?.(next, details);
        if (!details.canceled) setOwn(next);
      }}
    >
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>
          {props.heading ?? words.name}
        </WaterfallColumnHeader>
        <For each={props.columns}>
          {(column) => (
            <WaterfallColumnHeader>{column.label}</WaterfallColumnHeader>
          )}
        </For>
        <WaterfallColumnHeader>
          <Show
            when={props.ticks}
            fallback={<WaterfallAxis maxTicks={props.maxTicks} />}
          >
            {(ticks) => (
              <WaterfallAxis>
                <For each={ticks()}>
                  {(tick) => (
                    <WaterfallTick time={tick.time}>{tick.label}</WaterfallTick>
                  )}
                </For>
              </WaterfallAxis>
            )}
          </Show>
          <For each={props.marks}>
            {(mark) => (
              <WaterfallMark time={mark.time}>
                <span class="ui-visually-hidden">{mark.label}</span>
              </WaterfallMark>
            )}
          </For>
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      <For each={rows()} keyed={(row) => row.item.value}>
        {(row) => (
          <WaterfallRow
            value={row().item.value}
            style={{ "--waterfall-color": props.color?.(row().item) }}
          >
            <WaterfallRowHeader>
              <Show when={row().item.children?.length}>
                <WaterfallIndicator>
                  <Chevron />
                </WaterfallIndicator>
              </Show>
              <span>{row().item.label}</span>
            </WaterfallRowHeader>
            <For each={props.columns}>
              {(column) => (
                <WaterfallCell>{column.cell(row().item)}</WaterfallCell>
              )}
            </For>
            <WaterfallBar />
          </WaterfallRow>
        )}
      </For>
    </WaterfallRoot>
  );
}
