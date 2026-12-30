<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/date-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { isNarrow, onNarrowChange } from "@risinghq/ui/narrow";
  import {
    DatePicker,
    DatePickerInput,
    DatePickerTrigger,
    DatePickerContent,
  } from "@ui-sdk/svelte/date-picker";

  import { FRAME_KEYS } from "../field.ts";
  import { omit, createSignal, onSettled, ref, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import Months from "./Months.svelte";
  import {
    PART_KEYS,
    type Picker,
    named,
    type DateRangeFieldProps,
  } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/date.css";

  let {
    month: boundMonth = $bindable(),
    onMonthChange: tellMonth,
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: DateRangeFieldProps = $props();
  const partProps = withBound<DateRangeFieldProps>(given, {
    month: {
      get: () => boundMonth,
      set: (next) => (boundMonth = next),
      tell: () => tellMonth,
    },
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const rest = omit(partProps, ...FRAME_KEYS, ...PART_KEYS, "months");
  const [narrow, setNarrow] = createSignal(false);
  onSettled(() => {
    const read = () => setNarrow(isNarrow());
    read();
    return onNarrowChange(read);
  });
  const months = () => (narrow() ? 1 : (partProps.months ?? 2));
  const [row, setRow] = createSignal<HTMLElement | null>(null);
</script>

<SdkField {...partProps}
  ><DatePicker
    {...rest as Picker}
    mode="range"
    months={months()}
    name={partProps.name}
    disabled={partProps.disabled}
    ><div data-slot="date-range" {@attach ref(setRow)}>
      <DatePickerInput
        placeholder={partProps.placeholder?.start}
        {...named(partProps.labels?.start)}
      ></DatePickerInput><span aria-hidden="true">–</span><DatePickerInput
        end
        placeholder={partProps.placeholder?.end}
        aria-label={partProps.labels?.end ?? words.endDate}
      ></DatePickerInput><DatePickerTrigger
        aria-label={partProps.labels?.open ?? words.chooseDates}
      ></DatePickerTrigger>
    </div>
    <DatePickerContent anchor={row()} aria-label={words.chooseDates}
      ><Months
        count={months()}
        labels={partProps.labels}
        presets={partProps.presets}
      ></Months></DatePickerContent
    ></DatePicker
  ></SdkField
>
