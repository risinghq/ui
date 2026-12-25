// A wall calendar's model: the marks of each day, how a month's name is split
// and which way the page turns. The page turn is ./page-turn.ts.

export type DayMark = {
  /** Its ISO date, like "2026-12-18". */
  date: string;
  /** Says what the day holds, for assistive tech. */
  label: string;
  /** Draws a check beside the day: paid, sent, attended. */
  done?: boolean;
};

/** The marks of each date, in the order given. */
export function marksByDate<Mark extends DayMark>(
  marks: readonly Mark[],
): Map<string, Mark[]> {
  const days = new Map<string, Mark[]>();
  for (const mark of marks) {
    const day = days.get(mark.date);
    if (day) day.push(mark);
    else days.set(mark.date, [mark]);
  }
  return days;
}

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

/** What assistive tech reads for a day. */
export function dayLabel(
  date: string,
  marks: readonly DayMark[],
  locale: string,
): string {
  const day = new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone: "UTC",
  }).format(utc(date));
  return [day, ...marks.map((mark) => mark.label)].join(", ");
}

export type HeadingPart = { text: string; year: boolean };

/** A month's name in the locale's order, its year apart to be dimmed. */
export function headingParts(month: string, locale: string): HeadingPart[] {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .formatToParts(utc(`${month}-01`))
    .map((part) => ({ text: part.value, year: part.type === "year" }));
}

/** The month a rendered calendar shows, from its heading. */
export function shownMonth(page: Element): string {
  const heading = page.querySelector<HTMLElement>("[data-month]");
  return heading?.dataset.month ?? "";
}

const TILTS = [-5, 4, -3, 6, -6, 3, 5];

/** The angle a day's mark is stuck on at, in degrees, the same each time. */
export function markTilt(date: string): number {
  return TILTS[Number(date.slice(-2)) % TILTS.length]!;
}

/** Which way the page turns, or 0 when it does not. */
export function turnDirection(from: string, to: string): 1 | 0 | -1 {
  if (from === to) return 0;
  return to > from ? 1 : -1;
}
