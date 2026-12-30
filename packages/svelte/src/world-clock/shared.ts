// Written by scripts/svelte-from-solid.ts from packages/solid/src/world-clock.tsx. Change that file and run `bun run svelte`.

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
