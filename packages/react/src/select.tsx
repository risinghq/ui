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
} from "@ui-sdk/react/select";

import type { FrameProps } from "./field.tsx";
import { Check, Chevron } from "./icons.tsx";
import { entryKeys } from "./list-keys.ts";
import { SdkField } from "./sdk-frame.tsx";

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

function Option({ option }: { option: ListItem | string }) {
  const item = toItem(option);
  return (
    <SelectItem value={item.value} disabled={item.disabled}>
      <SelectItemText>{item.label}</SelectItemText>
      <SelectItemIndicator>
        <Check />
      </SelectItemIndicator>
    </SelectItem>
  );
}

function Group({ group }: { group: ListGroup }) {
  return (
    <SelectGroup>
      <SelectGroupLabel>{group.label}</SelectGroupLabel>
      {group.items.map((option) => (
        <Option key={toItem(option).value} option={option} />
      ))}
    </SelectGroup>
  );
}

function Row({ entry }: { entry: Entry }) {
  if (typeof entry === "string" || !("type" in entry))
    return <Option option={entry} />;
  return entry.type === "group" ? <Group group={entry} /> : <SelectSeparator />;
}

export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  required,
  "aria-label": ariaLabel,
  ...frame
}: SelectProps) {
  const keys = entryKeys(options);
  return (
    <SdkField {...frame}>
      <Base
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        placeholder={placeholder}
        required={required}
        disabled={frame.disabled}
      >
        <SelectTrigger aria-label={ariaLabel}>
          <SelectValue />
          <Chevron />
        </SelectTrigger>
        <SelectContent>
          {options.map((entry, index) => (
            <Row key={keys[index]} entry={entry} />
          ))}
        </SelectContent>
      </Base>
    </SdkField>
  );
}
