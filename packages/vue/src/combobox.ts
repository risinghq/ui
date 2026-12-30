// A labelled @ui-sdk combobox: a text input that filters a list of options
// and keeps one value, painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/combobox.css";
import {
  Combobox as Base,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  type ListData,
  type ListGroup,
  type ListItem,
} from "@ui-sdk/vue/combobox";
import { h, ref } from "vue";

import { stateful, type Child } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { Check } from "./icons.ts";
import { entryKeys } from "./list-keys.ts";
import { sdkFrame } from "./sdk-frame.ts";
import { useWords } from "./words.ts";

export type ComboboxProps = FrameProps & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: ListData;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Shown when no option matches. */
  empty?: Child;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

type Entry = ListData[number];

const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;

function renderOption(entry: ListItem | string, key?: string) {
  const item = toItem(entry);
  return h(
    ComboboxItem,
    {
      key: key ?? item.value,
      value: item.value,
      label: item.label,
      disabled: item.disabled,
    },
    () => [item.label, h(ComboboxItemIndicator, () => [h(Check)])],
  );
}

const group = (entry: ListGroup, key: string) =>
  h(ComboboxGroup, { key }, () => [
    h(ComboboxGroupLabel, () => entry.label),
    ...entry.items.map((item) => renderOption(item)),
  ]);

function row(entry: Entry, key: string) {
  if (typeof entry === "string" || !("type" in entry))
    return renderOption(entry, key);
  return entry.type === "group"
    ? group(entry, key)
    : h(ComboboxSeparator, { key });
}

export const Combobox = stateful<ComboboxProps>(
  "Combobox",
  (props) => {
    const words = useWords();
    const inputGroup = ref<HTMLDivElement>();
    return () => {
      const { frame: f, control } = splitFrame(props());
      const {
        options,
        placeholder,
        empty,
        "aria-label": ariaLabel,
        ...combobox
      } = control;
      const keys = entryKeys(options);
      return sdkFrame(
        f,
        h(Base, { ...combobox, items: options, disabled: f.disabled }, () => [
          h("div", { ref: inputGroup, "data-slot": "input-group" }, [
            h(ComboboxInput, { placeholder, "aria-label": ariaLabel }),
            h(ComboboxTrigger, { "aria-label": words.showOptions }),
          ]),
          h(ComboboxContent, { anchor: inputGroup.value }, () => [
            h(ComboboxEmpty, () => [empty ?? words.noOption]),
            h(ComboboxList, () =>
              options.map((entry, i) => row(entry, keys[i]!)),
            ),
          ]),
        ]),
      );
    };
  },
  ["disabled"],
);
