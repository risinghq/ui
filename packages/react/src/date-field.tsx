// A labelled @ui-sdk date picker: a date typed or picked from a calendar.
// DateField holds one ISO date, DateRangeField a start and an end.

import { isNarrow, onNarrowChange } from "@risinghq/ui/narrow";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/date.css";
import {
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  DatePicker,
  DatePickerContent,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
  type DatePickerValue,
} from "@ui-sdk/react/date-picker";
import { useReducer, useSyncExternalStore, type ComponentProps } from "react";

import type { FrameProps } from "./field.tsx";
import { replace } from "./own.ts";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

/** Names a screen reader speaks, in place of the WordsProvider's. */
export type DateLabels = {
  /** The calendar button. */
  open?: string;
  previous?: string;
  next?: string;
};

type Picker = ComponentProps<typeof DatePicker>;

type SharedProps = FrameProps &
  Omit<
    Picker,
    | "name"
    | "disabled"
    | "className"
    | "children"
    | "mode"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "placeholder"
  > & { labels?: DateLabels };

type ChangeDetails = Parameters<NonNullable<Picker["onValueChange"]>>[1];

export type DateFieldProps = SharedProps & {
  /** An ISO date such as "2026-10-12", or null. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, details: ChangeDetails) => void;
  placeholder?: string;
  /** Buttons under the calendar that pick a date. */
  presets?: { label: string; value: string }[];
};

export function DateField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  labels,
  presets,
  placeholder,
  ...picker
}: DateFieldProps) {
  const words = useWords();
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <DatePicker {...(picker as Picker)} name={name} disabled={disabled}>
        <DatePickerInput placeholder={placeholder} />
        <DatePickerTrigger aria-label={labels?.open ?? words.chooseDate} />
        <DatePickerContent aria-label={words.chooseDate}>
          <Months
            count={picker.months ?? 1}
            labels={labels}
            presets={presets}
          />
        </DatePickerContent>
      </DatePicker>
    </SdkField>
  );
}

export type DateRange = [start: string, end: string];

export type DateRangeFieldProps = SharedProps & {
  /** Two ISO dates, start and end, or null. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (value: DateRange | null, details: ChangeDetails) => void;
  /** Months side by side, 2 by default. A window under 40rem shows one. */
  months?: number;
  placeholder?: { start?: string; end?: string };
  /** Buttons under the calendar that pick a range, such as the last 7 days. */
  presets?: { label: string; value: DateRange }[];
  labels?: DateLabels & {
    /** The first input. The field's label by default. */
    start?: string;
    /** The second input. */
    end?: string;
  };
};

export function DateRangeField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  labels,
  presets,
  placeholder,
  months: wide = 2,
  ...picker
}: DateRangeFieldProps) {
  const words = useWords();
  const narrow = useSyncExternalStore(onNarrowChange, isNarrow, () => false);
  const months = narrow ? 1 : wide;
  const [row, setRow] = useReducer(replace<HTMLElement | null>, null);
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <DatePicker
        {...(picker as Picker)}
        mode="range"
        months={months}
        name={name}
        disabled={disabled}
      >
        <div data-slot="date-range" ref={setRow}>
          <DatePickerInput
            placeholder={placeholder?.start}
            {...named(labels?.start)}
          />
          <span aria-hidden="true">–</span>
          <DatePickerInput
            end
            placeholder={placeholder?.end}
            aria-label={labels?.end ?? words.endDate}
          />
          <DatePickerTrigger aria-label={labels?.open ?? words.chooseDates} />
        </div>
        <DatePickerContent anchor={row} aria-label={words.chooseDates}>
          <Months count={months} labels={labels} presets={presets} />
        </DatePickerContent>
      </DatePicker>
    </SdkField>
  );
}

function Months({
  count,
  labels,
  presets,
}: {
  count: number;
  labels?: DateLabels;
  presets?: { label: string; value: DatePickerValue }[];
}) {
  const words = useWords();
  return (
    <>
      <div>
        <CalendarPrevious
          aria-label={labels?.previous ?? words.previousMonth}
        />
        <CalendarHeading />
        <CalendarNext aria-label={labels?.next ?? words.nextMonth} />
      </div>
      <div data-slot="date-months">
        {Array.from({ length: count }, (_, offset) => (
          <CalendarGrid key={offset} offset={offset} />
        ))}
      </div>
      {presets?.length ? (
        <div data-slot="date-presets">
          {presets.map((preset) => (
            <DatePickerPreset key={preset.label} value={preset.value}>
              {preset.label}
            </DatePickerPreset>
          ))}
        </div>
      ) : null}
    </>
  );
}

// An undefined aria-label would replace the part's own name.
const named = (label?: string) => (label ? { "aria-label": label } : {});
