// Clocks for one or more time zones, painted by the theme's world-clock.css.
// The server does not know the reader's moment, so the hands and the digits
// start with the first tick on the page.

import {
  handAngles,
  onTick,
  zoneCity,
  zoneTime,
  type ZoneTime,
} from "@risinghq/ui/world-clock";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/world-clock.css";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

export type ClockZone = {
  /** An IANA zone such as "America/Lima". */
  zone: string;
  /** The zone's city by default. */
  label?: string;
};

export type WorldClockProps = {
  zones: ClockZone[];
  /** Names the list for assistive technology. */
  label: string;
  /** Shows the seconds and ticks on each one. */
  seconds?: boolean;
  /** 12-hour or 24-hour time. The language decides by default. */
  hour12?: boolean;
  /** The language of the time, such as "es-PE". The page's by default. */
  language?: string;
  /** False leaves the dial out. */
  face?: boolean;
};

export function WorldClock(props: WorldClockProps) {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [now, setNow] = createSignal<number>();
  createEffect(
    () => ({ el: root(), seconds: props.seconds }),
    ({ el, seconds }) =>
      el ? onTick(seconds ? "second" : "minute", setNow) : undefined,
  );
  const language = () =>
    props.language ??
    (root()?.closest<HTMLElement>("[lang]")?.lang || undefined);

  return (
    <ul data-slot="world-clock" aria-label={props.label} ref={setRoot}>
      <For each={props.zones}>
        {(entry) => {
          const time = createMemo(() => {
            const at = now();
            return at === undefined
              ? undefined
              : zoneTime(at, entry.zone, {
                  language: language(),
                  seconds: props.seconds,
                  hour12: props.hour12,
                });
          });
          return (
            <li data-slot="world-clock-zone">
              <Show when={props.face !== false}>
                <Face time={time()} seconds={props.seconds} />
              </Show>
              <span data-slot="world-clock-label">
                {entry.label ?? zoneCity(entry.zone)}
              </span>
              <time data-slot="world-clock-time">
                {time()?.time ?? (props.seconds ? "--:--:--" : "--:--")}
              </time>
              <span data-slot="world-clock-note">
                {time()?.note ?? "\u00a0"}
              </span>
            </li>
          );
        }}
      </For>
    </ul>
  );
}

function Face(props: { time: ZoneTime | undefined; seconds?: boolean }) {
  const angles = () => props.time && handAngles(props.time);
  const night = () =>
    props.time && (props.time.hour < 6 || props.time.hour >= 18);
  return (
    <svg
      data-slot="world-clock-face"
      data-night={night() ? "" : undefined}
      viewBox="-50 -50 100 100"
      aria-hidden="true"
    >
      <circle r="49" />
      <path d="M0-44v6M44 0h-6M0 44v-6M-44 0h6" />
      <Show when={angles()}>
        {(at) => (
          <>
            <line
              data-hand="hour"
              y2="-22"
              transform={`rotate(${at().hour})`}
            />
            <line
              data-hand="minute"
              y2="-34"
              transform={`rotate(${at().minute})`}
            />
            <Show when={props.seconds}>
              <line
                data-hand="second"
                y1="8"
                y2="-38"
                transform={`rotate(${at().second})`}
              />
            </Show>
          </>
        )}
      </Show>
    </svg>
  );
}
