<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/wall-calendar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { dayLabel, markTilt } from "@risinghq/ui/wall-calendar";
  import { CalendarDay, type CalendarGridCell } from "@ui-sdk/svelte/calendar";

  import { Check } from "../icons.ts";
  import type { DayMark } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/date.css";
  import "@risinghq/ui/theme/page-turn.css";
  import "@risinghq/ui/theme/wall-calendar.css";

  const props: {
    cell: CalendarGridCell;
    marks: DayMark[];
    locale: string;
  } = $props();

  const marked = () => props.marks.length > 0;
</script>

<CalendarDay
  value={props.cell.date}
  aria-label={dayLabel(props.cell.date, props.marks, props.locale)}
  >{#snippet children(day)}<span
      data-slot="wall-calendar-day"
      data-marked={marked() ? "" : undefined}
      style:--mark-tilt={`${markTilt(props.cell.date)}deg`}
      >{#if marked()}{#each props.marks.slice(0, 2) as mark (mark)}<span
            data-slot="wall-calendar-mark">{@render mark.icon()}</span
          >{/each}<span data-slot="wall-calendar-tag"
          >{#if props.marks.every((mark) => mark.done)}<Check
            ></Check>{/if}{day.label}</span
        >{:else}{day.label}{/if}</span
    >{/snippet}</CalendarDay
>
