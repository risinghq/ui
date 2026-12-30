// Written by scripts/vue-from-solid.ts from packages/solid/src/wall-calendar.tsx.
// Change that file and run `bun run vue`.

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
} from "@ui-sdk/vue/calendar";

import { component, type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/date.css";
import "@risinghq/ui/theme/page-turn.css";
import "@risinghq/ui/theme/wall-calendar.css";

import { Check } from "./icons.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";
import { useWords } from "./words.ts";

export type DayMark = Mark & {
  /** Drawn on the day, filling a small rounded tile. */
  icon: () => Child;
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

const Day = component<{
  cell: CalendarGridCell;
  marks: DayMark[];
  locale: string;
}>((props) => {
  const marked = () => props.marks.length > 0;
  return h(
    CalendarDay,
    {
      value: props.cell.date,
      "aria-label": dayLabel(props.cell.date, props.marks, props.locale),
    },
    ({ state: day }) =>
      h(
        "span",
        {
          "data-slot": "wall-calendar-day",
          "data-marked": marked() ? "" : undefined,
          style: { "--mark-tilt": `${markTilt(props.cell.date)}deg` },
        },
        [
          marked()
            ? [
                props.marks
                  .slice(0, 2)
                  .map((mark) =>
                    h("span", { "data-slot": "wall-calendar-mark" }, [
                      mark.icon(),
                    ]),
                  ),
                h("span", { "data-slot": "wall-calendar-tag" }, [
                  props.marks.every((mark) => mark.done) ? h(Check) : null,
                  day.label,
                ]),
              ]
            : day.label,
        ],
      ),
  );
});

export const WallCalendar = part<WallCalendarProps>(
  "WallCalendar",
  {
    props: [
      "label",
      "marks",
      "value",
      "defaultValue",
      "onValueChange",
      "locale",
      "labels",
      "onMonthChange",
      "month",
      "defaultMonth",
      "min",
      "max",
      "today",
      "timeZone",
      "weekStartsOn",
    ],
    booleans: [],
  },
  (props) => {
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

    return () =>
      h("div", { "data-slot": "wall-calendar", class: props.class }, [
        h("div", {
          "data-slot": "wall-calendar-binding",
          "aria-hidden": "true",
        }),
        h(
          "div",
          { "data-slot": "wall-calendar-page", ref: elementRef(setPage) },
          [
            h(
              Calendar,
              {
                "aria-label": props.label,
                month: props.month,
                defaultMonth: props.defaultMonth,
                onMonthChange: changeMonth,
                value: props.value,
                defaultValue: props.defaultValue,
                onValueChange: (value) =>
                  props.onValueChange?.(
                    typeof value === "string" ? value : null,
                  ),
                min: props.min,
                max: props.max,
                today: props.today,
                timeZone: props.timeZone,
                weekStartsOn: props.weekStartsOn,
                locale: locale(),
                weekdayFormat: "short",
              },
              () => [
                h("div", { "data-slot": "wall-calendar-header" }, [
                  h(CalendarHeading, null, ({ state }) =>
                    h("span", { "data-month": state.month }, [
                      headingParts(state.month, locale()).map((piece: any) =>
                        piece.year ? piece.text : h("b", null, [piece.text]),
                      ),
                    ]),
                  ),
                  h(CalendarPrevious, {
                    "aria-label": props.labels?.previous ?? words.previousMonth,
                  }),
                  h(CalendarNext, {
                    "aria-label": props.labels?.next ?? words.nextMonth,
                  }),
                ]),
                h(CalendarGrid, null, () => [
                  h(CalendarWeekdays, null),
                  h(CalendarWeeks, null, ({ cell }) =>
                    h(Day, {
                      cell,
                      locale: locale(),
                      marks:
                        (!cell.outside && marks().get(cell.date)) || NO_MARKS,
                    }),
                  ),
                ]),
              ],
            ),
          ],
        ),
      ]);
  },
);
