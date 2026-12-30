<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/date-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    CalendarPrevious,
    CalendarHeading,
    CalendarNext,
    CalendarGrid,
    DatePickerPreset,
    type DatePickerValue,
  } from "@ui-sdk/svelte/date-picker";

  import { useWords } from "../words.ts";
  import type { DateLabels } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/date.css";

  const props: {
    count: number;
    labels?: DateLabels;
    presets?: { label: string; value: DatePickerValue }[];
  } = $props();

  const words = useWords();
</script>

<div>
  <CalendarPrevious aria-label={props.labels?.previous ?? words.previousMonth}
  ></CalendarPrevious><CalendarHeading></CalendarHeading><CalendarNext
    aria-label={props.labels?.next ?? words.nextMonth}
  ></CalendarNext>
</div>
<div data-slot="date-months">
  {#each { length: props.count }, offset}<CalendarGrid {offset}
    ></CalendarGrid>{/each}
</div>
{#if props.presets?.length}<div data-slot="date-presets">
    {#each props.presets as preset (preset)}<DatePickerPreset
        value={preset.value}>{preset.label}</DatePickerPreset
      >{/each}
  </div>{/if}
