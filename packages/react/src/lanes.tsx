// Rooms, people or machines against the clock, painted by the theme's
// lanes.css. The page passes `now`, so the server and the reader agree on it.

import {
  axisShare,
  clockTime,
  doneShare,
  freeGaps,
  laneTicks,
  tickCovered,
  type Gap,
  type Lane,
  type LaneItem,
} from "@risinghq/ui/lanes";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/lanes.css";
import { useEffect, useRef, type CSSProperties } from "react";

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

export function Lanes({
  lanes,
  label,
  start,
  end,
  now,
  free,
  freeFrom = 15,
  every = 60,
  format = clockTime,
  onSelect,
}: LanesProps) {
  const root = useRef<HTMLElement>(null);
  const share = (at: number) => axisShare(at, start, end);
  const place = (gap: Gap) =>
    ({
      "--lane-start": share(gap.start),
      "--lane-end": share(gap.end),
    }) as CSSProperties;
  const ahead = { start: Math.max(start, now ?? 0), end };

  // A schedule wider than its box opens at the present, not at the morning.
  // It runs once, so a minute that passes never moves what someone reads.
  useEffect(() => {
    const el = root.current;
    const line = el?.querySelector<HTMLElement>("[data-slot=lanes-now-line]");
    if (el && line) el.scrollLeft = line.offsetLeft - el.clientWidth / 4;
  }, []);

  return (
    <section
      data-slot="lanes"
      aria-label={label}
      tabIndex={0}
      ref={root}
      style={{ "--lanes-hours": (end - start) / 60 } as CSSProperties}
    >
      <div data-slot="lanes-body">
        <div data-slot="lanes-axis" aria-hidden="true">
          {laneTicks(start, end, every).map((at) => (
            <span
              key={at}
              data-slot="lanes-tick"
              data-covered={tickCovered(at, now) ? "" : undefined}
              style={{ "--lane-start": share(at) } as CSSProperties}
            >
              {format(at)}
            </span>
          ))}
        </div>

        <ul data-slot="lanes-list">
          {lanes.map((lane) => (
            <li key={lane.value} data-slot="lane">
              <div data-slot="lane-header">
                <span data-slot="lane-label">{lane.label}</span>
                {lane.note && <span data-slot="lane-note">{lane.note}</span>}
              </div>
              <ul data-slot="lane-track">
                {free !== undefined &&
                  freeGaps(lane.items, ahead, freeFrom).map((gap) => (
                    <li
                      key={gap.start}
                      data-slot="lane-free"
                      style={place(gap)}
                    >
                      <span>{free}</span>
                      <span className="visually-hidden">
                        {`${format(gap.start)}–${format(gap.end)}`}
                      </span>
                    </li>
                  ))}
                {lane.items.map((item) => (
                  <li
                    key={item.value}
                    data-slot="lane-place"
                    style={place(item)}
                  >
                    <Item
                      item={item}
                      done={doneShare(item, now)}
                      hours={`${format(item.start)}–${format(item.end)}`}
                      onSelect={onSelect && (() => onSelect(item, lane))}
                    />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        {now !== undefined && (
          <div data-slot="lanes-now" aria-hidden="true">
            <span
              data-slot="lanes-now-line"
              style={{ "--lane-start": share(now) } as CSSProperties}
            >
              <span data-slot="lanes-now-time">{format(now)}</span>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function Item({
  item,
  done,
  hours,
  onSelect,
}: {
  item: LaneItem;
  done: number;
  hours: string;
  onSelect?: () => void;
}) {
  const look = {
    "data-slot": "lane-item",
    "data-tone": item.tone,
    "data-state": done === 1 ? "past" : done > 0 ? "active" : undefined,
    style: { "--lane-done": done } as CSSProperties,
  };
  const text = (
    <>
      <span data-slot="lane-item-label">{item.label}</span>
      <span data-slot="lane-item-note">{item.note ?? hours}</span>
      {item.note && <span className="visually-hidden">{hours}</span>}
    </>
  );

  return onSelect ? (
    <button type="button" onClick={onSelect} {...look}>
      {text}
    </button>
  ) : (
    <div {...look}>{text}</div>
  );
}
