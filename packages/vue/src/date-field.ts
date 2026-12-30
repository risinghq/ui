// Written by scripts/vue-from-solid.ts from packages/solid/src/date-field.tsx.
// Change that file and run `bun run vue`.

// A labelled @ui-sdk date picker: a date typed or picked from a calendar.
// DateField holds one ISO date, DateRangeField a start and an end.

import { isNarrow, onNarrowChange } from "@risinghq/ui/narrow";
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
} from "@ui-sdk/vue/date-picker";

import { type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/date.css";
import { createSignal, elementRef, h, omit, onSettled, part } from "./part.ts";
import { FRAME_KEYS, type FrameProps } from "./sdk-frame.ts";
import { SdkField } from "./sdk-frame.ts";
import { useWords } from "./words.ts";

/** Names a screen reader speaks, in place of the WordsProvider's. */
export type DateLabels = {
  /** The calendar button. */
  open?: string;
  previous?: string;
  next?: string;
};

type Picker = PropsOf<typeof DatePicker>;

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

export const DateField = part<DateFieldProps>(
  "DateField",
  {
    props: [
      "labels",
      "value",
      "defaultValue",
      "onValueChange",
      "placeholder",
      "presets",
      "label",
      "description",
      "error",
      "messages",
      "name",
      "disabled",
      "months",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const rest = () => omit(props, ...FRAME_KEYS, ...PART_KEYS);
    return () =>
      h(SdkField, { ...omit(props) }, () => [
        h(
          DatePicker,
          { ...(rest() as Picker), name: props.name, disabled: props.disabled },
          () => [
            h(DatePickerInput, { placeholder: props.placeholder }),
            h(DatePickerTrigger, {
              "aria-label": props.labels?.open ?? words.chooseDate,
            }),
            h(DatePickerContent, { "aria-label": words.chooseDate }, () => [
              h(Months, {
                count: props.months ?? 1,
                labels: props.labels,
                presets: props.presets,
              }),
            ]),
          ],
        ),
      ]);
  },
);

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

export const DateRangeField = part<DateRangeFieldProps>(
  "DateRangeField",
  {
    props: [
      "labels",
      "value",
      "defaultValue",
      "onValueChange",
      "months",
      "placeholder",
      "presets",
      "label",
      "description",
      "error",
      "messages",
      "name",
      "disabled",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const rest = () => omit(props, ...FRAME_KEYS, ...PART_KEYS, "months");
    const [narrow, setNarrow] = createSignal(false);
    onSettled(() => {
      const read = () => setNarrow(isNarrow());
      read();
      return onNarrowChange(read);
    });
    const months = () => (narrow() ? 1 : (props.months ?? 2));
    const [row, setRow] = createSignal<HTMLElement | null>(null);
    return () =>
      h(SdkField, { ...omit(props) }, () => [
        h(
          DatePicker,
          {
            ...(rest() as Picker),
            mode: "range",
            months: months(),
            name: props.name,
            disabled: props.disabled,
          },
          () => [
            h("div", { "data-slot": "date-range", ref: elementRef(setRow) }, [
              h(DatePickerInput, {
                placeholder: props.placeholder?.start,
                ...named(props.labels?.start),
              }),
              h("span", { "aria-hidden": "true" }, "–"),
              h(DatePickerInput, {
                end: true,
                placeholder: props.placeholder?.end,
                "aria-label": props.labels?.end ?? words.endDate,
              }),
              h(DatePickerTrigger, {
                "aria-label": props.labels?.open ?? words.chooseDates,
              }),
            ]),
            h(
              DatePickerContent,
              { anchor: row(), "aria-label": words.chooseDates },
              () => [
                h(Months, {
                  count: months(),
                  labels: props.labels,
                  presets: props.presets,
                }),
              ],
            ),
          ],
        ),
      ]);
  },
);

const Months = part<{
  count: number;
  labels?: DateLabels;
  presets?: { label: string; value: DatePickerValue }[];
}>(
  "Months",
  { props: ["count", "labels", "presets"], booleans: [] },
  (props) => {
    const words = useWords();
    return () => [
      h("div", null, [
        h(CalendarPrevious, {
          "aria-label": props.labels?.previous ?? words.previousMonth,
        }),
        h(CalendarHeading, null),
        h(CalendarNext, {
          "aria-label": props.labels?.next ?? words.nextMonth,
        }),
      ]),
      h("div", { "data-slot": "date-months" }, [
        Array.from({ length: props.count }, (_, offset) =>
          h(CalendarGrid, { offset }),
        ),
      ]),
      props.presets?.length
        ? h("div", { "data-slot": "date-presets" }, [
            props.presets?.map((preset) =>
              h(DatePickerPreset, { value: preset.value }, () => [
                preset.label,
              ]),
            ),
          ])
        : null,
    ];
  },
);

// An undefined aria-label would replace the part's own name.
const named = (label?: string) => (label ? { "aria-label": label } : {});
