// The time in a time zone, and a tick that lands on the second or the minute.

export type ZoneTime = {
  hour: number;
  minute: number;
  second: number;
  /** The time in words, such as "14:05" or "2:05 PM". */
  time: string;
  /** The day and the offset, such as "Mon, GMT-5". */
  note: string;
};

export type ZoneTimeOptions = {
  /** The language of the words, such as "es-PE". English by default. */
  language?: string;
  seconds?: boolean;
  /** 12-hour or 24-hour time. The language decides by default. */
  hour12?: boolean;
};

const formats = new Map<string, Intl.DateTimeFormat>();

function format(language: string, options: Intl.DateTimeFormatOptions) {
  const key = language + JSON.stringify(options);
  const known = formats.get(key);
  if (known) return known;
  const made = new Intl.DateTimeFormat(language, options);
  formats.set(key, made);
  return made;
}

/** Reads the clock of an IANA zone such as "America/Lima". */
export function zoneTime(
  now: number,
  zone: string,
  options: ZoneTimeOptions = {},
): ZoneTime {
  const language = options.language ?? "en";
  const digits = format("en", {
    timeZone: zone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: string) =>
    Number(digits.find((part) => part.type === type)?.value);
  return {
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
    time: format(language, {
      timeZone: zone,
      hour: "numeric",
      minute: "2-digit",
      second: options.seconds ? "2-digit" : undefined,
      hour12: options.hour12,
    }).format(now),
    note: format(language, {
      timeZone: zone,
      weekday: "short",
      timeZoneName: "shortOffset",
    }).format(now),
  };
}

/** The city an IANA zone is named after: "America/New_York" is "New York". */
export function zoneCity(zone: string): string {
  return zone.slice(zone.lastIndexOf("/") + 1).replaceAll("_", " ");
}

/** The angle of each hand from twelve, in degrees. */
export function handAngles({ hour, minute, second }: ZoneTime) {
  return {
    hour: (hour % 12) * 30 + minute / 2,
    minute: minute * 6,
    second: second * 6,
  };
}

/**
 * Calls back now and on every whole second or minute. A page that was hidden
 * catches up as soon as it shows.
 */
export function onTick(
  every: "second" | "minute",
  run: (now: number) => void,
): () => void {
  const step = every === "second" ? 1000 : 60_000;
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    clearTimeout(timer);
    const now = Date.now();
    run(now);
    timer = setTimeout(tick, step - (now % step));
  };
  const show = () => {
    if (!document.hidden) tick();
  };
  tick();
  document.addEventListener("visibilitychange", show);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", show);
  };
}
