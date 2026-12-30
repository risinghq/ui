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
} from "@ui-sdk/solid/select";
import { For } from "solid-js";

import type { FrameProps } from "./field.tsx";
import { Check, Chevron } from "./icons.tsx";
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

function Option(props: { option: ListItem | string }) {
  const item = () => toItem(props.option);
  return (
    <SelectItem value={item().value} disabled={item().disabled}>
      <SelectItemText>{item().label}</SelectItemText>
      <SelectItemIndicator>
        <Check />
      </SelectItemIndicator>
    </SelectItem>
  );
}

function Group(props: { group: ListGroup }) {
  return (
    <SelectGroup>
      <SelectGroupLabel>{props.group.label}</SelectGroupLabel>
      <For each={props.group.items}>
        {(option) => <Option option={option} />}
      </For>
    </SelectGroup>
  );
}

function Row(props: { entry: Entry }) {
  const entry = props.entry;
  if (typeof entry === "string" || !("type" in entry))
    return <Option option={entry} />;
  return entry.type === "group" ? <Group group={entry} /> : <SelectSeparator />;
}

export function Select(props: SelectProps) {
  return (
    <SdkField {...props}>
      <Base
        items={props.options}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value) => props.onValueChange?.(value)}
        placeholder={props.placeholder}
        required={props.required}
        disabled={props.disabled}
      >
        <SelectTrigger aria-label={props["aria-label"]}>
          <SelectValue />
          <Chevron />
        </SelectTrigger>
        <SelectContent>
          <For each={props.options}>{(entry) => <Row entry={entry} />}</For>
        </SelectContent>
      </Base>
    </SdkField>
  );
}
