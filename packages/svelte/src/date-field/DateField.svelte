<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/date-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    DatePicker,
    DatePickerInput,
    DatePickerTrigger,
    DatePickerContent,
  } from "@ui-sdk/svelte/date-picker";

  import { FRAME_KEYS } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import Months from "./Months.svelte";
  import { PART_KEYS, type Picker, type DateFieldProps } from "./shared.ts";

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
  }: DateFieldProps = $props();
  const partProps = withBound<DateFieldProps>(given, {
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
  const rest = omit(partProps, ...FRAME_KEYS, ...PART_KEYS);
</script>

<SdkField {...partProps}
  ><DatePicker
    {...rest as Picker}
    name={partProps.name}
    disabled={partProps.disabled}
    ><DatePickerInput placeholder={partProps.placeholder}
    ></DatePickerInput><DatePickerTrigger
      aria-label={partProps.labels?.open ?? words.chooseDate}
    ></DatePickerTrigger><DatePickerContent aria-label={words.chooseDate}
      ><Months
        count={partProps.months ?? 1}
        labels={partProps.labels}
        presets={partProps.presets}
      ></Months></DatePickerContent
    ></DatePicker
  ></SdkField
>
