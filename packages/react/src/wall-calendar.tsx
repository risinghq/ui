// A month on a wire-bound wall calendar. A press on Next rolls the page up
// over the rings; a day can carry marks. Painted by the theme's
// wall-calendar.css. The model is @risinghq/ui/wall-calendar and the turn is
// @risinghq/ui/page-turn.

import { pageTurner, type PageTurner } from "@risinghq/ui/page-turn";
import {
  dayLabel,
  headingParts,
  markTilt,
  marksByDate,
  shownMonth,
  turnDirection,
  type DayMark as Mark,
} from "@risinghq/ui/wall-calendar";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/date.css";
import "@risinghq/ui/theme/page-turn.css";
import "@risinghq/ui/theme/wall-calendar.css";
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekdays,
  CalendarWeeks,
  type CalendarGridCell,
  type CalendarOptions,
} from "@ui-sdk/react/calendar";
import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Check } from "./icons.tsx";
import { useWords } from "./words.tsx";

export type DayMark = Mark & {
  /** Drawn on the day, filling a small rounded tile. */
  icon: () => ReactNode;
};

export type WallCalendarProps = Pick<
  CalendarOptions,
  | "month"
  | "defaultMonth"
  | "onMonthChange"
  | "min"
  | "max"
  | "today"
  | "timeZone"
  | "weekStartsOn"
> & {
  /** Names the calendar for assistive tech. */
  label: string;
  /** What falls on which day. A day draws its first two marks. */
  marks?: DayMark[];
  /** The selected ISO date. Pass it to control the calendar. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (date: string | null) => void;
  /** Fixed, so the server and the browser print the same names. */
  locale?: string;
  /** Names the two buttons in another language. */
  labels?: { previous: string; next: string };
  className?: string;
};

const NO_MARKS: DayMark[] = [];

function Day({
  cell,
  marks,
  locale,
}: {
  cell: CalendarGridCell;
  marks: DayMark[];
  locale: string;
}) {
  const marked = marks.length > 0;
  return (
    <CalendarDay
      value={cell.date}
      aria-label={dayLabel(cell.date, marks, locale)}
    >
      {(day) => (
        <span
          data-slot="wall-calendar-day"
          data-marked={marked ? "" : undefined}
          style={
            { "--mark-tilt": `${markTilt(cell.date)}deg` } as CSSProperties
          }
        >
          {marked ? (
            <>
              {marks.slice(0, 2).map((mark) => (
                <span key={mark.label} data-slot="wall-calendar-mark">
                  {mark.icon()}
                </span>
              ))}
              <span data-slot="wall-calendar-tag">
                {marks.every((mark) => mark.done) && <Check />}
                {day.label}
              </span>
            </>
          ) : (
            day.label
          )}
        </span>
      )}
    </CalendarDay>
  );
}

export function WallCalendar({
  label,
  marks = NO_MARKS,
  locale = "en-US",
  labels,
  onMonthChange,
  onValueChange,
  className,
  ...options
}: WallCalendarProps) {
  const words = useWords();
  const page = useRef<HTMLDivElement>(null);
  const turner = useRef<PageTurner>(null);
  const days = useMemo(() => marksByDate(marks), [marks]);

  useEffect(() => {
    const made = pageTurner(page.current!);
    turner.current = made;
    return () => made.stop();
  }, []);

  const changeMonth: CalendarOptions["onMonthChange"] = (month, details) => {
    onMonthChange?.(month, details);
    if (details.canceled || details.reason === "list-navigation") return;
    const direction = turnDirection(shownMonth(page.current!), month);
    if (direction !== 0) turner.current?.turn(direction);
  };

  return (
    <div data-slot="wall-calendar" className={className}>
      <div data-slot="wall-calendar-binding" aria-hidden="true" />
      <div data-slot="wall-calendar-page" ref={page}>
        <Calendar
          {...options}
          aria-label={label}
          onMonthChange={changeMonth}
          onValueChange={(value) =>
            onValueChange?.(typeof value === "string" ? value : null)
          }
          locale={locale}
          weekdayFormat="short"
        >
          <div data-slot="wall-calendar-header">
            <CalendarHeading>
              {(state) => (
                <span data-month={state.month}>
                  {headingParts(state.month, locale).map((part) =>
                    part.year ? part.text : <b key={part.text}>{part.text}</b>,
                  )}
                </span>
              )}
            </CalendarHeading>
            <CalendarPrevious
              aria-label={labels?.previous ?? words.previousMonth}
            />
            <CalendarNext aria-label={labels?.next ?? words.nextMonth} />
          </div>
          <CalendarGrid>
            <CalendarWeekdays />
            <CalendarWeeks>
              {(cell) => (
                <Day
                  cell={cell}
                  locale={locale}
                  marks={(!cell.outside && days.get(cell.date)) || NO_MARKS}
                />
              )}
            </CalendarWeeks>
          </CalendarGrid>
        </Calendar>
      </div>
    </div>
  );
}
