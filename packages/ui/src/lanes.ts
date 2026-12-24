// Where things sit on a shared clock: hours along the top, one lane for each
// place or person. Times are minutes after midnight, so 9:30 is 570.

export type LaneTone = "neutral" | "accent" | "success" | "warning" | "danger";

export type LaneItem = {
  value: string;
  label: string;
  /** A second line, such as "12 min left". The hours by default. */
  note?: string;
  start: number;
  end: number;
  tone?: LaneTone;
};

export type Lane = {
  value: string;
  label: string;
  /** A second line under the name, such as who works there. */
  note?: string;
  /** What fills the lane. Two that overlap need a lane each. */
  items: LaneItem[];
};

export type Gap = { start: number; end: number };

/** Prints minutes after midnight: 570 is "9:30". */
export function clockTime(minutes: number): string {
  const whole = Math.round(minutes);
  const hour = Math.floor(whole / 60) % 24;
  return `${hour}:${String(whole % 60).padStart(2, "0")}`;
}

/** The round moments to label between two times. */
export function laneTicks(start: number, end: number, every: number): number[] {
  const ticks: number[] = [];
  const first = Math.ceil(start / every) * every;
  for (let at = first; at < end; at += every) ticks.push(at);
  return ticks;
}

/** Whether the time of the present would print over a tick's label. */
export function tickCovered(at: number, now: number | undefined): boolean {
  return now !== undefined && at - now < 20 && now - at < 50;
}

/** How far along the axis a moment sits, from 0 to 1. */
export function axisShare(at: number, start: number, end: number): number {
  return Math.min(1, Math.max(0, (at - start) / (end - start)));
}

/** The share of an item that is over, from 0 to 1. */
export function doneShare(item: Gap, now: number | undefined): number {
  return now === undefined ? 0 : axisShare(now, item.start, item.end);
}

/** The empty stretches of a lane that last `atLeast` minutes or more. */
export function freeGaps(items: Gap[], span: Gap, atLeast: number): Gap[] {
  const gaps: Gap[] = [];
  let from = span.start;
  const keep = (to: number) => {
    if (to - from >= atLeast) gaps.push({ start: from, end: to });
  };

  for (const item of items.toSorted((a, b) => a.start - b.start)) {
    keep(Math.min(item.start, span.end));
    from = Math.max(from, item.end);
  }
  keep(span.end);

  return gaps;
}
