// Events in order, from a list. The theme's timeline.css paints them.

import { formatDate, type ISODate } from "@ui-sdk/react/date";
import {
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  Timeline as TimelineRoot,
} from "@ui-sdk/react/timeline";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/timeline.css";
import type { ComponentProps, ReactNode } from "react";

export type TimelineEvent = {
  title: ReactNode;
  /** The date or moment, such as "2026-03-14" or "2026-03-14T09:30Z". */
  date?: string;
  /** The words for the date. A plain date prints in the timeline's language. */
  when?: ReactNode;
  description?: ReactNode;
  status?: "complete" | "current" | "upcoming";
  /** An icon for the marker, which is a dot without one. */
  icon?: ReactNode;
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

export function Timeline({ items, label, language, ...rest }: TimelineProps) {
  return (
    <TimelineRoot {...rest} aria-label={label}>
      {Array.from(items, (item, index) => {
        const words = item.when ?? (item.date && printed(item.date, language));
        return (
          <TimelineItem key={index} status={item.status}>
            <TimelineMarker>{item.icon}</TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{item.title}</TimelineTitle>
            {words && <TimelineTime dateTime={item.date}>{words}</TimelineTime>}
            {item.description && (
              <TimelineDescription>{item.description}</TimelineDescription>
            )}
          </TimelineItem>
        );
      })}
    </TimelineRoot>
  );
}

function printed(date: string, language = "en") {
  return /^\d{4}-\d\d-\d\d$/.test(date)
    ? formatDate(date as ISODate, language, { dateStyle: "medium" })
    : date;
}
