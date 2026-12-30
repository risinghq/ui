// Written by scripts/vue-from-solid.ts from packages/solid/src/lanes.tsx.
// Change that file and run `bun run vue`.

// Rooms, people or machines against the clock, painted by the theme's
// lanes.css. The page passes `now`, so the server and the reader agree on it.

import {
  axisShare,
  clockTime,
  doneShare,
  freeGaps,
  laneTicks,
  type Gap,
  type Lane,
  type LaneItem,
} from "@risinghq/ui/lanes";

import { component } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/lanes.css";

export type { Lane, LaneItem, LaneTone } from "@risinghq/ui/lanes";

export type LanesProps = {
  lanes: Lane[];
  /** Names the schedule for assistive technology. */
  label: string;
  /** The first and the last moment shown, in minutes after midnight. */
  start: number;
  end: number;
  /** Draws the line of the present, and dims what is over. */
  now?: number;
  /** Labels the empty stretches still ahead, such as "Free". */
  free?: string;
  /** The shortest empty stretch to label, in minutes. */
  freeFrom?: number;
  /** Minutes between two labels on the axis. */
  every?: number;
  /** Prints a moment. "9:30" by default. */
  format?: (minutes: number) => string;
  /** Turns each item into a button. */
  onSelect?: (item: LaneItem, lane: Lane) => void;
};

export const Lanes = part<LanesProps>(
  "Lanes",
  {
    props: [
      "lanes",
      "label",
      "start",
      "end",
      "now",
      "free",
      "freeFrom",
      "every",
      "format",
      "onSelect",
    ],
    booleans: [],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const print = (at: number) => (props.format ?? clockTime)(at);
    const share = (at: number) => axisShare(at, props.start, props.end);
    const place = (gap: Gap) => ({
      "--lane-start": share(gap.start),
      "--lane-end": share(gap.end),
    });
    const gaps = (lane: Lane) =>
      props.free === undefined
        ? []
        : freeGaps(
            lane.items,
            { start: Math.max(props.start, props.now ?? 0), end: props.end },
            props.freeFrom ?? 15,
          );

    // A schedule wider than its box opens at the present, not at the morning.
    createEffect(root, (el) => {
      if (el && props.now !== undefined) {
        const line = el.querySelector<HTMLElement>(
          "[data-slot=lanes-now-line]",
        );
        el.scrollLeft = (line?.offsetLeft ?? 0) - el.clientWidth / 4;
      }
    });

    return () =>
      h(
        "section",
        {
          "data-slot": "lanes",
          "aria-label": props.label,
          tabindex: "0",
          ref: elementRef(setRoot),
          style: { "--lanes-hours": (props.end - props.start) / 60 },
        },
        [
          h("div", { "data-slot": "lanes-body" }, [
            h("div", { "data-slot": "lanes-axis", "aria-hidden": "true" }, [
              laneTicks(props.start, props.end, props.every ?? 60).map((at) =>
                h(
                  "span",
                  {
                    "data-slot": "lanes-tick",
                    style: { "--lane-start": share(at) },
                  },
                  [print(at)],
                ),
              ),
            ]),
            h("ul", { "data-slot": "lanes-list" }, [
              props.lanes.map((lane) =>
                h("li", { key: lane.value, "data-slot": "lane" }, [
                  h("div", { "data-slot": "lane-header" }, [
                    h("span", { "data-slot": "lane-label" }, [lane.label]),
                    lane.note
                      ? h("span", { "data-slot": "lane-note" }, [lane.note])
                      : null,
                  ]),
                  h("ul", { "data-slot": "lane-track" }, [
                    gaps(lane).map((gap) =>
                      h("li", { "data-slot": "lane-free", style: place(gap) }, [
                        h("span", null, [props.free]),
                        h("span", { class: "ui-visually-hidden" }, [
                          `${print(gap.start)}–${print(gap.end)}`,
                        ]),
                      ]),
                    ),
                    lane.items.map((item) =>
                      h(
                        "li",
                        {
                          key: item.value,
                          "data-slot": "lane-place",
                          style: place(item),
                        },
                        [
                          h(Item, {
                            item,
                            done: doneShare(item, props.now),
                            hours: `${print(item.start)}–${print(item.end)}`,
                            onSelect:
                              props.onSelect &&
                              (() => props.onSelect?.(item, lane)),
                          }),
                        ],
                      ),
                    ),
                  ]),
                ]),
              ),
            ]),
            props.now !== undefined
              ? h("div", { "data-slot": "lanes-now", "aria-hidden": "true" }, [
                  h(
                    "span",
                    {
                      "data-slot": "lanes-now-line",
                      style: { "--lane-start": share(props.now!) },
                    },
                    [
                      h("span", { "data-slot": "lanes-now-time" }, [
                        print(props.now!),
                      ]),
                    ],
                  ),
                ])
              : null,
          ]),
        ],
      );
  },
);

const Item = component<{
  item: LaneItem;
  done: number;
  hours: string;
  onSelect?: () => void;
}>((props) => {
  return h(
    props.onSelect ? "button" : "div",
    {
      type: props.onSelect ? "button" : undefined,
      onClick: props.onSelect,
      "data-slot": "lane-item",
      "data-tone": props.item.tone,
      "data-state":
        props.done === 1 ? "past" : props.done > 0 ? "active" : undefined,
      style: { "--lane-done": props.done },
    },
    [
      h("span", { "data-slot": "lane-item-label" }, [props.item.label]),
      h("span", { "data-slot": "lane-item-note" }, [
        props.item.note ?? props.hours,
      ]),
      props.item.note
        ? h("span", { class: "ui-visually-hidden" }, [props.hours])
        : null,
    ],
  );
});
