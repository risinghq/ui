// The browser's own select with a label, drawn from a list of options.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/select.css";
import { controlAttributes } from "@risinghq/ui/field";
import {
  needsEmptyRow,
  isGroup,
  isSeparator,
  toOption,
  type Option,
  type OptionEntry,
  type OptionGroup,
} from "@risinghq/ui/options";
import { useContext, type ChangeEvent, type ComponentProps } from "react";

import { FieldContext, FormField, type FrameProps } from "./field.tsx";
import { entryKeys } from "./list-keys.ts";

type Picked = {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  /** The picked value. Null shows the placeholder. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** What it says until a value is picked. */
  placeholder?: string;
};

export type SelectProps = FrameProps &
  Picked &
  Omit<
    ComponentProps<"select">,
    keyof FrameProps | keyof Picked | "multiple" | "children"
  >;

function Choice({ option }: { option: Option | string }) {
  const { value, label, disabled } = toOption(option);
  return (
    <option value={value} disabled={disabled}>
      {label}
    </option>
  );
}

function Group({ group }: { group: OptionGroup }) {
  return (
    <optgroup label={group.label}>
      {group.items.map((option) => (
        <Choice key={toOption(option).value} option={option} />
      ))}
    </optgroup>
  );
}

function Entry({ entry }: { entry: OptionEntry }) {
  if (isGroup(entry)) return <Group group={entry} />;
  if (isSeparator(entry)) return <hr />;
  return <Choice option={entry} />;
}

function Control({
  options,
  value,
  defaultValue,
  onValueChange,
  onChange,
  placeholder,
  ...rest
}: Omit<SelectProps, keyof FrameProps>) {
  const field = useContext(FieldContext);
  const keys = entryKeys(options);
  // React takes one of the two, and no null.
  const picked =
    value === undefined
      ? { defaultValue: defaultValue ?? undefined }
      : { value: value ?? "" };

  function change(event: ChangeEvent<HTMLSelectElement>) {
    onChange?.(event);
    onValueChange?.(event.target.value);
  }

  return (
    <div data-slot="select">
      <select
        data-slot="input"
        {...rest}
        {...controlAttributes(rest, field)}
        {...picked}
        onChange={change}
      >
        {needsEmptyRow(options, placeholder, value ?? defaultValue) ? (
          <option value="" hidden>
            {placeholder}
          </option>
        ) : null}
        {options.map((entry, index) => (
          <Entry key={keys[index]} entry={entry} />
        ))}
      </select>
    </div>
  );
}

export function Select({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...control
}: SelectProps) {
  const frame = { label, description, error, messages, name, disabled };
  return (
    <FormField {...frame} id={control.id} className={className}>
      <Control {...control} />
    </FormField>
  );
}
