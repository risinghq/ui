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
} from "@ui-sdk/solid/date-picker";
import {
  For,
  Repeat,
  Show,
  createSignal,
  omit,
  onSettled,
  type ComponentProps,
} from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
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
    | "class"
    | "children"
    | "mode"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "placeholder"
  > & { labels?: DateLabels };

type ChangeDetails = Parameters<NonNullable<Picker["onValueChange"]>>[1];

const PART_KEYS = ["labels", "presets", "placeholder"] as const;

export type DateFieldProps = SharedProps & {
  /** An ISO date such as "2026-10-12", or null. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null, details: ChangeDetails) => void;
  placeholder?: string;
  /** Buttons under the calendar that pick a date. */
  presets?: { label: string; value: string }[];
};

export function DateField(props: DateFieldProps) {
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS, ...PART_KEYS);
  return (
    <SdkField {...props}>
      <DatePicker
        {...(rest as Picker)}
        name={props.name}
        disabled={props.disabled}
      >
        <DatePickerInput placeholder={props.placeholder} />
        <DatePickerTrigger
          aria-label={props.labels?.open ?? words.chooseDate}
        />
        <DatePickerContent aria-label={words.chooseDate}>
          <Months
            count={props.months ?? 1}
            labels={props.labels}
            presets={props.presets}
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

export function DateRangeField(props: DateRangeFieldProps) {
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS, ...PART_KEYS, "months");
  const [narrow, setNarrow] = createSignal(false);
  onSettled(() => {
    const read = () => setNarrow(isNarrow());
    read();
    return onNarrowChange(read);
  });
  const months = () => (narrow() ? 1 : (props.months ?? 2));
  const [row, setRow] = createSignal<HTMLElement | null>(null);
  return (
    <SdkField {...props}>
      <DatePicker
        {...(rest as Picker)}
        mode="range"
        months={months()}
        name={props.name}
        disabled={props.disabled}
      >
        <div data-slot="date-range" ref={setRow}>
          <DatePickerInput
            placeholder={props.placeholder?.start}
            {...named(props.labels?.start)}
          />
          <span aria-hidden="true">–</span>
          <DatePickerInput
            end
            placeholder={props.placeholder?.end}
            aria-label={props.labels?.end ?? words.endDate}
          />
          <DatePickerTrigger
            aria-label={props.labels?.open ?? words.chooseDates}
          />
        </div>
        <DatePickerContent anchor={row()} aria-label={words.chooseDates}>
          <Months
            count={months()}
            labels={props.labels}
            presets={props.presets}
          />
        </DatePickerContent>
      </DatePicker>
    </SdkField>
  );
}

function Months(props: {
  count: number;
  labels?: DateLabels;
  presets?: { label: string; value: DatePickerValue }[];
}) {
  const words = useWords();
  return (
    <>
      <div>
        <CalendarPrevious
          aria-label={props.labels?.previous ?? words.previousMonth}
        />
        <CalendarHeading />
        <CalendarNext aria-label={props.labels?.next ?? words.nextMonth} />
      </div>
      <div data-slot="date-months">
        <Repeat count={props.count}>
          {(offset) => <CalendarGrid offset={offset} />}
        </Repeat>
      </div>
      <Show when={props.presets?.length}>
        <div data-slot="date-presets">
          <For each={props.presets}>
            {(preset) => (
              <DatePickerPreset value={preset.value}>
                {preset.label}
              </DatePickerPreset>
            )}
          </For>
        </div>
      </Show>
    </>
  );
}

// An undefined aria-label would replace the part's own name.
const named = (label?: string) => (label ? { "aria-label": label } : {});
