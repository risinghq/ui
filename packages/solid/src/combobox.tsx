// A labelled @ui-sdk combobox: a text input that filters a list of options
// and keeps one value, painted by the theme's sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/combobox.css";
import type { JSX } from "@solidjs/web";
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
} from "@ui-sdk/solid/combobox";
import { createSignal, For } from "solid-js";

import type { FrameProps } from "./field.tsx";
import { Check } from "./icons.tsx";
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
  empty?: JSX.Element;
  /** Names the input when the field has no visible label. */
  "aria-label"?: string;
};

type Entry = ListData[number];

const toItem = (option: ListItem | string): ListItem =>
  typeof option === "string" ? { value: option, label: option } : option;

function Option(props: { option: ListItem | string }) {
  const item = () => toItem(props.option);
  return (
    <ComboboxItem
      value={item().value}
      label={item().label}
      disabled={item().disabled}
    >
      {item().label}
      <ComboboxItemIndicator>
        <Check />
      </ComboboxItemIndicator>
    </ComboboxItem>
  );
}

function Group(props: { group: ListGroup }) {
  return (
    <ComboboxGroup>
      <ComboboxGroupLabel>{props.group.label}</ComboboxGroupLabel>
      <For each={props.group.items}>
        {(option) => <Option option={option} />}
      </For>
    </ComboboxGroup>
  );
}

function Row(props: { entry: Entry }) {
  const entry = props.entry;
  if (typeof entry === "string" || !("type" in entry))
    return <Option option={entry} />;
  return entry.type === "group" ? (
    <Group group={entry} />
  ) : (
    <ComboboxSeparator />
  );
}

export function Combobox(props: ComboboxProps) {
  const words = useWords();
  const [group, setGroup] = createSignal<HTMLElement>();
  return (
    <SdkField {...props}>
      <Base
        items={props.options}
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value) => props.onValueChange?.(value)}
        required={props.required}
        disabled={props.disabled}
      >
        <div ref={setGroup} data-slot="input-group">
          <ComboboxInput
            placeholder={props.placeholder}
            aria-label={props["aria-label"]}
          />
          <ComboboxTrigger aria-label={words.showOptions} />
        </div>
        <ComboboxContent anchor={group()}>
          <ComboboxEmpty>{props.empty ?? words.noOption}</ComboboxEmpty>
          <ComboboxList>
            <For each={props.options}>{(entry) => <Row entry={entry} />}</For>
          </ComboboxList>
        </ComboboxContent>
      </Base>
    </SdkField>
  );
}
