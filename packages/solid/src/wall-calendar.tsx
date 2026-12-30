// A month on a wire-bound wall calendar. A press on Next rolls the page up
// over the rings; a day can carry marks. Painted by the theme's
// wall-calendar.css. The model is @risinghq/ui/wall-calendar and the turn is
// @risinghq/ui/page-turn.

import { pageTurner, type PageTurner } from "@risinghq/ui/page-turn";
import {
  headingParts,
  markTilt,
  dayLabel,
  marksByDate,
  shownMonth,
  turnDirection,
  type DayMark as Mark,
} from "@risinghq/ui/wall-calendar";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/date.css";
import "@risinghq/ui/theme/page-turn.css";
import "@risinghq/ui/theme/wall-calendar.css";
import type { JSX } from "@solidjs/web";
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
} from "@ui-sdk/solid/calendar";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

import { Check } from "./icons.tsx";
import { useWords } from "./words.tsx";

export type DayMark = Mark & {
  /** Drawn on the day, filling a small rounded tile. */
  icon: () => JSX.Element;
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
  class?: string;
};

const NO_MARKS: DayMark[] = [];

function Day(props: {
  cell: CalendarGridCell;
  marks: DayMark[];
  locale: string;
}) {
  const marked = () => props.marks.length > 0;
  return (
    <CalendarDay
      value={props.cell.date}
      aria-label={dayLabel(props.cell.date, props.marks, props.locale)}
    >
      {(day) => (
        <span
          data-slot="wall-calendar-day"
          data-marked={marked() ? "" : undefined}
          style={{ "--mark-tilt": `${markTilt(props.cell.date)}deg` }}
        >
          <Show when={marked()} fallback={day.label}>
            <For each={props.marks.slice(0, 2)}>
              {(mark) => (
                <span data-slot="wall-calendar-mark">{mark.icon()}</span>
              )}
            </For>
            <span data-slot="wall-calendar-tag">
              <Show when={props.marks.every((mark) => mark.done)}>
                <Check />
              </Show>
              {day.label}
            </span>
          </Show>
        </span>
      )}
    </CalendarDay>
  );
}

export function WallCalendar(props: WallCalendarProps): JSX.Element {
  const words = useWords();
  const [page, setPage] = createSignal<HTMLElement>();
  const locale = () => props.locale ?? "en-US";
  const marks = createMemo(() => marksByDate(props.marks ?? NO_MARKS));
  let turner: PageTurner | undefined;

  createEffect(page, (el) => {
    if (!el) return undefined;
    const made = pageTurner(el);
    turner = made;
    return () => made.stop();
  });

  const changeMonth: CalendarOptions["onMonthChange"] = (month, details) => {
    props.onMonthChange?.(month, details);
    if (details.canceled || details.reason === "list-navigation") return;
    const el = page();
    const direction = el ? turnDirection(shownMonth(el), month) : 0;
    if (direction !== 0) turner?.turn(direction);
  };

  return (
    <div data-slot="wall-calendar" class={props.class}>
      <div data-slot="wall-calendar-binding" aria-hidden="true" />
      <div data-slot="wall-calendar-page" ref={setPage}>
        <Calendar
          aria-label={props.label}
          month={props.month}
          defaultMonth={props.defaultMonth}
          onMonthChange={changeMonth}
          value={props.value}
          defaultValue={props.defaultValue}
          onValueChange={(value) =>
            props.onValueChange?.(typeof value === "string" ? value : null)
          }
          min={props.min}
          max={props.max}
          today={props.today}
          timeZone={props.timeZone}
          weekStartsOn={props.weekStartsOn}
          locale={locale()}
          weekdayFormat="short"
        >
          <div data-slot="wall-calendar-header">
            <CalendarHeading>
              {(state) => (
                <span data-month={state.month}>
                  <For each={headingParts(state.month, locale())} keyed={false}>
                    {(piece) => (
                      <Show
                        when={piece().year}
                        fallback={<b>{piece().text}</b>}
                      >
                        {piece().text}
                      </Show>
                    )}
                  </For>
                </span>
              )}
            </CalendarHeading>
            <CalendarPrevious
              aria-label={props.labels?.previous ?? words.previousMonth}
            />
            <CalendarNext aria-label={props.labels?.next ?? words.nextMonth} />
          </div>
          <CalendarGrid>
            <CalendarWeekdays />
            <CalendarWeeks>
              {(cell) => (
                <Day
                  cell={cell}
                  locale={locale()}
                  marks={(!cell.outside && marks().get(cell.date)) || NO_MARKS}
                />
              )}
            </CalendarWeeks>
          </CalendarGrid>
        </Calendar>
      </div>
    </div>
  );
}
