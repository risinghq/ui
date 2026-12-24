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
import { Dynamic } from "@solidjs/web";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/lanes.css";
import { For, Show, createEffect, createSignal } from "solid-js";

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

export function Lanes(props: LanesProps) {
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
      const line = el.querySelector<HTMLElement>("[data-slot=lanes-now-line]");
      el.scrollLeft = (line?.offsetLeft ?? 0) - el.clientWidth / 4;
    }
  });

  return (
    <section
      data-slot="lanes"
      aria-label={props.label}
      tabindex="0"
      ref={setRoot}
      style={{ "--lanes-hours": (props.end - props.start) / 60 }}
    >
      <div data-slot="lanes-body">
        <div data-slot="lanes-axis" aria-hidden="true">
          <For each={laneTicks(props.start, props.end, props.every ?? 60)}>
            {(at) => (
              <span
                data-slot="lanes-tick"
                data-covered={tickCovered(at, props.now) ? "" : undefined}
                style={{ "--lane-start": share(at) }}
              >
                {print(at)}
              </span>
            )}
          </For>
        </div>

        <ul data-slot="lanes-list">
          <For each={props.lanes} keyed={(lane) => lane.value}>
            {(lane) => (
              <li data-slot="lane">
                <div data-slot="lane-header">
                  <span data-slot="lane-label">{lane().label}</span>
                  <Show when={lane().note}>
                    <span data-slot="lane-note">{lane().note}</span>
                  </Show>
                </div>
                <ul data-slot="lane-track">
                  <For each={gaps(lane())}>
                    {(gap) => (
                      <li data-slot="lane-free" style={place(gap)}>
                        <span>{props.free}</span>
                        <span class="visually-hidden">
                          {`${print(gap.start)}–${print(gap.end)}`}
                        </span>
                      </li>
                    )}
                  </For>
                  <For each={lane().items} keyed={(item) => item.value}>
                    {(item) => (
                      <li data-slot="lane-place" style={place(item())}>
                        <Item
                          item={item()}
                          done={doneShare(item(), props.now)}
                          hours={`${print(item().start)}–${print(item().end)}`}
                          onSelect={
                            props.onSelect &&
                            (() => props.onSelect?.(item(), lane()))
                          }
                        />
                      </li>
                    )}
                  </For>
                </ul>
              </li>
            )}
          </For>
        </ul>

        <Show when={props.now !== undefined}>
          <div data-slot="lanes-now" aria-hidden="true">
            <span
              data-slot="lanes-now-line"
              style={{ "--lane-start": share(props.now!) }}
            >
              <span data-slot="lanes-now-time">{print(props.now!)}</span>
            </span>
          </div>
        </Show>
      </div>
    </section>
  );
}

function Item(props: {
  item: LaneItem;
  done: number;
  hours: string;
  onSelect?: () => void;
}) {
  return (
    <Dynamic
      component={props.onSelect ? "button" : "div"}
      type={props.onSelect ? "button" : undefined}
      onClick={props.onSelect}
      data-slot="lane-item"
      data-tone={props.item.tone}
      data-state={
        props.done === 1 ? "past" : props.done > 0 ? "active" : undefined
      }
      style={{ "--lane-done": props.done }}
    >
      <span data-slot="lane-item-label">{props.item.label}</span>
      <span data-slot="lane-item-note">{props.item.note ?? props.hours}</span>
      <Show when={props.item.note}>
        <span class="visually-hidden">{props.hours}</span>
      </Show>
    </Dynamic>
  );
}
