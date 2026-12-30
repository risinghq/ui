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
} from "@ui-sdk/react/combobox";
import { useState, type ReactNode } from "react";

import type { FrameProps } from "./field.tsx";
import { Check } from "./icons.tsx";
import { entryKeys } from "./list-keys.ts";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

export type ComboboxProps = FrameProps & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: ListData;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  /** Shown when no option matches. */
  empty?: ReactNode;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

type Entry = ListData[number];

const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;

function Option({ option }: { option: ListItem | string }) {
  const item = toItem(option);
  return (
    <ComboboxItem
      value={item.value}
      label={item.label}
      disabled={item.disabled}
    >
      {item.label}
      <ComboboxItemIndicator>
        <Check />
      </ComboboxItemIndicator>
    </ComboboxItem>
  );
}

function Group({ group }: { group: ListGroup }) {
  return (
    <ComboboxGroup>
      <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
      {group.items.map((option) => (
        <Option key={toItem(option).value} option={option} />
      ))}
    </ComboboxGroup>
  );
}

function Row({ entry }: { entry: Entry }) {
  if (typeof entry === "string" || !("type" in entry))
    return <Option option={entry} />;
  return entry.type === "group" ? (
    <Group group={entry} />
  ) : (
    <ComboboxSeparator />
  );
}

export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  required,
  empty,
  "aria-label": ariaLabel,
  ...frame
}: ComboboxProps) {
  const words = useWords();
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  const keys = entryKeys(options);
  return (
    <SdkField {...frame}>
      <Base
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        required={required}
        disabled={frame.disabled}
      >
        <div ref={setGroup} data-slot="input-group">
          <ComboboxInput placeholder={placeholder} aria-label={ariaLabel} />
          <ComboboxTrigger aria-label={words.showOptions} />
        </div>
        <ComboboxContent anchor={group ?? undefined}>
          <ComboboxEmpty>{empty ?? words.noOption}</ComboboxEmpty>
          <ComboboxList>
            {options.map((entry, index) => (
              <Row key={keys[index]} entry={entry} />
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Base>
    </SdkField>
  );
}
