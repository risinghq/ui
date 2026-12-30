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
} from "@ui-sdk/react/waterfall";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/waterfall.css";
import {
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Chevron } from "./icons.tsx";
import { useWords } from "./words.tsx";

/** A span: `value`, `label`, `start`, `duration` and `children`. */
export type Span = WaterfallDataItem;

export type WaterfallColumn = {
  label: string;
  cell: (span: Span) => ReactNode;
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
  const {
    items,
    label,
    heading = words.name,
    columns,
    marks,
    color,
    maxTicks,
    ticks,
    expanded: controlled,
    defaultExpanded,
    onExpandedChange,
    ...rest
  } = props;
  const [own, setOwn] = useState(defaultExpanded ?? []);
  const expanded = controlled ?? own;

  return (
    <WaterfallRoot
      {...rest}
      aria-label={label}
      items={items}
      expanded={expanded}
      onExpandedChange={(next, details) => {
        onExpandedChange?.(next, details);
        if (!details.canceled) setOwn(next);
      }}
    >
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>{heading}</WaterfallColumnHeader>
        {columns?.map((column) => (
          <WaterfallColumnHeader key={column.label}>
            {column.label}
          </WaterfallColumnHeader>
        ))}
        <WaterfallColumnHeader>
          {ticks ? (
            <WaterfallAxis>
              {ticks.map((tick) => (
                <WaterfallTick key={tick.time} time={tick.time}>
                  {tick.label}
                </WaterfallTick>
              ))}
            </WaterfallAxis>
          ) : (
            <WaterfallAxis maxTicks={maxTicks} />
          )}
          {marks?.map((mark) => (
            <WaterfallMark key={mark.label} time={mark.time}>
              <span className="ui-visually-hidden">{mark.label}</span>
            </WaterfallMark>
          ))}
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {visibleWaterfallRows(items, expanded).map(({ item }) => (
        <WaterfallRow
          key={item.value}
          value={item.value}
          style={{ "--waterfall-color": color?.(item) } as CSSProperties}
        >
          <WaterfallRowHeader>
            {item.children?.length ? (
              <WaterfallIndicator>
                <Chevron />
              </WaterfallIndicator>
            ) : null}
            <span>{item.label}</span>
          </WaterfallRowHeader>
          {columns?.map((column) => (
            <WaterfallCell key={column.label}>
              {column.cell(item)}
            </WaterfallCell>
          ))}
          <WaterfallBar />
        </WaterfallRow>
      ))}
    </WaterfallRoot>
  );
}
