<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/wall-calendar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type PageTurner, pageTurner } from "@risinghq/ui/page-turn";
  import {
    marksByDate,
    turnDirection,
    shownMonth,
    headingParts,
  } from "@risinghq/ui/wall-calendar";
  import {
    type CalendarOptions,
    Calendar,
    CalendarHeading,
    CalendarPrevious,
    CalendarNext,
    CalendarGrid,
    CalendarWeekdays,
    CalendarWeeks,
  } from "@ui-sdk/svelte/calendar";

  import {
    createSignal,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import Day from "./Day.svelte";
  import { NO_MARKS, type WallCalendarProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/date.css";
  import "@risinghq/ui/theme/page-turn.css";
  import "@risinghq/ui/theme/wall-calendar.css";

  let {
    month: boundMonth = $bindable(),
    onMonthChange: tellMonth,
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: WallCalendarProps = $props();
  const partProps = withBound<WallCalendarProps>(given, {
    month: {
      get: () => boundMonth,
      set: (next) => (boundMonth = next),
      tell: () => tellMonth,
    },
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const [page, setPage] = createSignal<HTMLElement>();
  const locale = () => partProps.locale ?? "en-US";
  const marks = createMemo(() => marksByDate(partProps.marks ?? NO_MARKS));
  let turner: PageTurner | undefined;

  createEffect(page, (el) => {
    if (!el) return undefined;
    const made = pageTurner(el);
    turner = made;
    return () => made.stop();
  });

  const changeMonth: CalendarOptions["onMonthChange"] = (month, details) => {
    partProps.onMonthChange?.(month, details);
    if (details.canceled || details.reason === "list-navigation") return;
    const el = page();
    const direction = el ? turnDirection(shownMonth(el), month) : 0;
    if (direction !== 0) turner?.turn(direction);
  };
</script>

<div data-slot="wall-calendar" class={partProps.class}>
  <div data-slot="wall-calendar-binding" aria-hidden="true"></div>
  <div data-slot="wall-calendar-page" {@attach ref(setPage)}>
    <Calendar
      aria-label={partProps.label}
      month={partProps.month}
      defaultMonth={partProps.defaultMonth}
      onMonthChange={changeMonth}
      value={partProps.value}
      defaultValue={partProps.defaultValue}
      onValueChange={(value) =>
        partProps.onValueChange?.(typeof value === "string" ? value : null)}
      min={partProps.min}
      max={partProps.max}
      today={partProps.today}
      timeZone={partProps.timeZone}
      weekStartsOn={partProps.weekStartsOn}
      locale={locale()}
      weekdayFormat="short"
      ><div data-slot="wall-calendar-header">
        <CalendarHeading
          >{#snippet children(state)}<span data-month={state.month}
              >{#each headingParts(state.month, locale()) as piece}{#if piece.year}{piece.text}{:else}<b
                    >{piece.text}</b
                  >{/if}{/each}</span
            >{/snippet}</CalendarHeading
        ><CalendarPrevious
          aria-label={partProps.labels?.previous ?? words.previousMonth}
        ></CalendarPrevious><CalendarNext
          aria-label={partProps.labels?.next ?? words.nextMonth}
        ></CalendarNext>
      </div>
      <CalendarGrid
        ><CalendarWeekdays></CalendarWeekdays><CalendarWeeks
          >{#snippet children(cell)}<Day
              {cell}
              locale={locale()}
              marks={(!cell.outside && marks().get(cell.date)) || NO_MARKS}
            ></Day>{/snippet}</CalendarWeeks
        ></CalendarGrid
      ></Calendar
    >
  </div>
</div>
