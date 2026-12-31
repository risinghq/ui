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

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/world-clock.css";
import { useEffect, useReducer, useRef } from "react";

import { replace } from "./own.ts";

export type ClockZone = {
  /** An IANA zone such as "America/Lima". */
  zone: string;
  /** The zone's city by default. */
  label?: string;
};

type Tick = { now: number; language?: string };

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

export function WorldClock({
  zones,
  label,
  seconds,
  hour12,
  language,
  face = true,
}: WorldClockProps) {
  const root = useRef<HTMLUListElement>(null);
  const [tick, setTick] = useReducer(replace<Tick | undefined>, undefined);
  useEffect(
    () =>
      onTick(seconds ? "second" : "minute", (now) =>
        setTick({
          now,
          language:
            root.current?.closest<HTMLElement>("[lang]")?.lang || undefined,
        }),
      ),
    [seconds],
  );

  return (
    <ul data-slot="world-clock" aria-label={label} ref={root}>
      {zones.map((entry) => {
        const time =
          tick &&
          zoneTime(tick.now, entry.zone, {
            language: language ?? tick.language,
            seconds,
            hour12,
          });
        return (
          <li
            data-slot="world-clock-zone"
            key={`${entry.zone} ${entry.label ?? ""}`}
          >
            {face && <Face time={time} seconds={seconds} />}
            <span data-slot="world-clock-label">
              {entry.label ?? zoneCity(entry.zone)}
            </span>
            <time data-slot="world-clock-time">
              {time?.time ?? (seconds ? "--:--:--" : "--:--")}
            </time>
            <span data-slot="world-clock-note">{time?.note ?? "\u00a0"}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Face({
  time,
  seconds,
}: {
  time: ZoneTime | undefined;
  seconds?: boolean;
}) {
  const angles = time && handAngles(time);
  const night = time && (time.hour < 6 || time.hour >= 18);
  return (
    <svg
      data-slot="world-clock-face"
      data-night={night ? "" : undefined}
      viewBox="-50 -50 100 100"
      aria-hidden="true"
    >
      <circle r="49" />
      <path d="M0-44v6M44 0h-6M0 44v-6M-44 0h6" />
      {angles && (
        <>
          <line
            data-hand="hour"
            y2="-22"
            transform={`rotate(${angles.hour})`}
          />
          <line
            data-hand="minute"
            y2="-34"
            transform={`rotate(${angles.minute})`}
          />
          {seconds && (
            <line
              data-hand="second"
              y1="8"
              y2="-38"
              transform={`rotate(${angles.second})`}
            />
          )}
        </>
      )}
    </svg>
  );
}
