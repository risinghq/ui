// Controls that pick from a few visible options, on @ui-sdk: a segmented
// control and a radio group that keep one value, and toggles that stay pressed.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/segmented.css";
import type { JSX } from "@solidjs/web";
import {
  Radio,
  RadioGroup as BaseRadioGroup,
  RadioIndicator,
} from "@ui-sdk/solid/radio";
import {
  SegmentedControl as BaseSegmented,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control";
import {
  Toggle as BaseToggle,
  ToggleGroup as BaseToggleGroup,
} from "@ui-sdk/solid/toggle";
import { For, type ComponentProps } from "solid-js";

import { FormField, type FrameProps } from "./field.tsx";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: JSX.Element; disabled?: boolean };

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

export function SegmentedControl(props: SegmentedControlProps) {
  return (
    <FormField {...props}>
      <BaseSegmented
        value={props.value ?? undefined}
        defaultValue={props.defaultValue ?? undefined}
        onValueChange={(value) => props.onValueChange?.(value)}
        required={props.required}
        disabled={props.disabled}
        aria-label={props["aria-label"]}
      >
        <SegmentedControlIndicator />
        <For each={props.options.map(toChoice)}>
          {(choice) => (
            <SegmentedControlItem
              value={choice.value}
              disabled={choice.disabled}
            >
              {choice.label}
            </SegmentedControlItem>
          )}
        </For>
      </BaseSegmented>
    </FormField>
  );
}

export type RadioGroupProps = OneOf;

export function RadioGroup(props: RadioGroupProps) {
  return (
    <FormField {...props}>
      <BaseRadioGroup
        value={props.value}
        defaultValue={props.defaultValue}
        onValueChange={(value) => props.onValueChange?.(value)}
        required={props.required}
        disabled={props.disabled}
        name={props.name}
      >
        <For each={props.options.map(toChoice)}>
          {(choice) => (
            <label>
              <Radio value={choice.value} disabled={choice.disabled}>
                <RadioIndicator />
              </Radio>
              {choice.label}
            </label>
          )}
        </For>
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
  label: JSX.Element;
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
  class?: string;
};

export function ToggleGroup(props: ToggleGroupProps) {
  return (
    <BaseToggleGroup
      aria-label={props.label}
      multiple={props.multiple}
      value={props.value}
      defaultValue={props.defaultValue}
      onValueChange={(value) => props.onValueChange?.(value)}
      disabled={props.disabled}
      class={props.class}
    >
      <For each={props.items}>
        {(item) => (
          <BaseToggle
            value={item.value}
            aria-label={item["aria-label"]}
            disabled={item.disabled}
          >
            {item.label}
          </BaseToggle>
        )}
      </For>
    </BaseToggleGroup>
  );
}
