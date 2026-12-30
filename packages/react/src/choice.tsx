// Controls that pick from a few visible options, on @ui-sdk: a segmented
// control and a radio group that keep one value, and toggles that stay pressed.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/segmented.css";
import {
  Radio,
  RadioGroup as BaseRadioGroup,
  RadioIndicator,
} from "@ui-sdk/react/radio";
import {
  SegmentedControl as BaseSegmented,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import {
  Toggle as BaseToggle,
  ToggleGroup as BaseToggleGroup,
} from "@ui-sdk/react/toggle";
import type { ComponentProps, ReactNode } from "react";

import { FormField, type FrameProps } from "./field.tsx";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: ReactNode; disabled?: boolean };

const toChoice = (choice: Choice) =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

type OneOf = FrameProps & {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  required?: boolean;
};

export type SegmentedControlProps = OneOf & {
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
};

export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  required,
  "aria-label": ariaLabel,
  ...frame
}: SegmentedControlProps) {
  return (
    <FormField {...frame}>
      <BaseSegmented
        value={value ?? undefined}
        defaultValue={defaultValue ?? undefined}
        onValueChange={(next) => onValueChange?.(next)}
        required={required}
        disabled={frame.disabled}
        aria-label={ariaLabel}
      >
        <SegmentedControlIndicator />
        {options.map(toChoice).map((choice) => (
          <SegmentedControlItem
            key={choice.value}
            value={choice.value}
            disabled={choice.disabled}
          >
            {choice.label}
          </SegmentedControlItem>
        ))}
      </BaseSegmented>
    </FormField>
  );
}

export type RadioGroupProps = OneOf;

export function RadioGroup({
  options,
  value,
  defaultValue,
  onValueChange,
  required,
  ...frame
}: RadioGroupProps) {
  return (
    <FormField {...frame}>
      <BaseRadioGroup
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next)}
        required={required}
        disabled={frame.disabled}
        name={frame.name}
      >
        {options.map(toChoice).map((choice) => (
          <label key={choice.value}>
            <Radio value={choice.value} disabled={choice.disabled}>
              <RadioIndicator />
            </Radio>
            {choice.label}
          </label>
        ))}
      </BaseRadioGroup>
    </FormField>
  );
}

export type ToggleProps = ComponentProps<typeof BaseToggle>;

/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export function Toggle(props: ToggleProps) {
  return <BaseToggle {...props} />;
}

export type ToggleItem = {
  value: string;
  label: ReactNode;
  /** Names a toggle whose label is an icon or a glyph. */
  "aria-label"?: string;
  disabled?: boolean;
};

export type ToggleGroupProps = {
  /** Names the group. */
  label: string;
  items: ToggleItem[];
  /** Lets more than one toggle be pressed. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
};

export function ToggleGroup({
  label,
  items,
  onValueChange,
  ...group
}: ToggleGroupProps) {
  return (
    <BaseToggleGroup
      aria-label={label}
      onValueChange={(next) => onValueChange?.(next)}
      {...group}
    >
      {items.map((item) => (
        <BaseToggle
          key={item.value}
          value={item.value}
          aria-label={item["aria-label"]}
          disabled={item.disabled}
        >
          {item.label}
        </BaseToggle>
      ))}
    </BaseToggleGroup>
  );
}
