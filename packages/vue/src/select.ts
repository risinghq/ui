// A labelled @ui-sdk select drawn from a list of options, painted by the
// theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/separator.css";
import "@risinghq/ui/theme/select.css";
import {
  Select as Base,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type ListData,
  type ListGroup,
  type ListItem,
} from "@ui-sdk/vue/select";
import { h } from "vue";

import { component } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { Check, Chevron } from "./icons.ts";
import { entryKeys } from "./list-keys.ts";
import { sdkFrame } from "./sdk-frame.ts";

export type SelectProps = FrameProps & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: ListData;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Names the trigger when the field has no visible label. */
  "aria-label"?: string;
};

type Entry = ListData[number];

const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;

function renderOption(entry: ListItem | string, key?: string) {
  const item = toItem(entry);
  return h(
    SelectItem,
    { key: key ?? item.value, value: item.value, disabled: item.disabled },
    () => [
      h(SelectItemText, () => item.label),
      h(SelectItemIndicator, () => [h(Check)]),
    ],
  );
}

const group = (entry: ListGroup, key: string) =>
  h(SelectGroup, { key }, () => [
    h(SelectGroupLabel, () => entry.label),
    ...entry.items.map((item) => renderOption(item)),
  ]);

function row(entry: Entry, key: string) {
  if (typeof entry === "string" || !("type" in entry))
    return renderOption(entry, key);
  return entry.type === "group"
    ? group(entry, key)
    : h(SelectSeparator, { key });
}

export const Select = component<SelectProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { options, "aria-label": ariaLabel, ...select } = control;
    const keys = entryKeys(options);
    return sdkFrame(
      f,
      h(Base, { ...select, items: options, disabled: f.disabled }, () => [
        h(SelectTrigger, { "aria-label": ariaLabel }, () => [
          h(SelectValue),
          h(Chevron),
        ]),
        h(SelectContent, () => options.map((entry, i) => row(entry, keys[i]!))),
      ]),
    );
  },
  ["disabled"],
);
