// Written by scripts/vue-from-solid.ts from packages/solid/src/timeline.tsx.
// Change that file and run `bun run vue`.

// Events in order, from a list. The theme's timeline.css paints them.

import { formatDate, type ISODate } from "@ui-sdk/vue/date";
import {
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  Timeline as TimelineRoot,
} from "@ui-sdk/vue/timeline";

import { component, type Child, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/timeline.css";
import { h, omit } from "./part.ts";

export type TimelineEvent = {
  title: Child;
  /** The date or moment, such as "2026-03-14" or "2026-03-14T09:30Z". */
  date?: string;
  /** The words for the date. A plain date prints in the timeline's language. */
  when?: Child;
  description?: Child;
  status?: "complete" | "current" | "upcoming";
  /** An icon for the marker, which is a dot without one. */
  icon?: Child;
};

type Own = {
  items: TimelineEvent[];
  /** Names the list for assistive technology. */
  label: string;
  /** The language of the dates, such as "es-PE". English by default. */
  language?: string;
};

export type TimelineProps = Own &
  Omit<PropsOf<typeof TimelineRoot>, keyof Own | "children">;

export const Timeline = component<TimelineProps>((props) => {
  const rest = () => omit(props, "items", "label", "language");
  const words = (item: TimelineEvent) =>
    item.when ?? (item.date && printed(item.date, props.language));
  return h(TimelineRoot, { ...rest(), "aria-label": props.label }, () => [
    props.items.map((item) =>
      h(TimelineItem, { status: item.status }, () => [
        h(TimelineMarker, null, () => [item.icon]),
        h(TimelineConnector, null),
        h(TimelineTitle, null, () => [item.title]),
        words(item)
          ? h(TimelineTime, { datetime: item.date }, () => [words(item)])
          : null,
        item.description
          ? h(TimelineDescription, null, () => [item.description])
          : null,
      ]),
    ),
  ]);
});

function printed(date: string, language = "en") {
  return /^\d{4}-\d\d-\d\d$/.test(date)
    ? formatDate(date as ISODate, language, { dateStyle: "medium" })
    : date;
}
