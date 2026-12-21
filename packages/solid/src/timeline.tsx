// Events in order, from a list. The theme's timeline.css paints them.

import type { ComponentProps, JSX } from "@solidjs/web";
import { formatDate, type ISODate } from "@ui-sdk/solid/date";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/timeline.css";
import {
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  Timeline as TimelineRoot,
} from "@ui-sdk/solid/timeline";
import { For, Show, omit } from "solid-js";

export type TimelineEvent = {
  title: JSX.Element;
  /** The date or moment, such as "2026-03-14" or "2026-03-14T09:30Z". */
  date?: string;
  /** The words for the date. A plain date prints in the timeline's language. */
  when?: JSX.Element;
  description?: JSX.Element;
  status?: "complete" | "current" | "upcoming";
  /** An icon for the marker, which is a dot without one. */
  icon?: JSX.Element;
};

type Own = {
  items: TimelineEvent[];
  /** Names the list for assistive technology. */
  label: string;
  /** The language of the dates, such as "es-PE". English by default. */
  language?: string;
};

export type TimelineProps = Own &
  Omit<ComponentProps<typeof TimelineRoot>, keyof Own | "children">;

export function Timeline(props: TimelineProps) {
  const rest = omit(props, "items", "label", "language");
  const words = (item: TimelineEvent) =>
    item.when ?? (item.date && printed(item.date, props.language));
  return (
    <TimelineRoot {...rest} aria-label={props.label}>
      <For each={props.items}>
        {(item) => (
          <TimelineItem status={item.status}>
            <TimelineMarker>{item.icon}</TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{item.title}</TimelineTitle>
            <Show when={words(item)}>
              <TimelineTime datetime={item.date}>{words(item)}</TimelineTime>
            </Show>
            <Show when={item.description}>
              <TimelineDescription>{item.description}</TimelineDescription>
            </Show>
          </TimelineItem>
        )}
      </For>
    </TimelineRoot>
  );
}

function printed(date: string, language = "en") {
  return /^\d{4}-\d\d-\d\d$/.test(date)
    ? formatDate(date as ISODate, language, { dateStyle: "medium" })
    : date;
}
