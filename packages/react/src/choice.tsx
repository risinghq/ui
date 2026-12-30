// Controls that pick from a few visible options: a segmented control and a
// radio group on the browser's own radios, and toggles that stay pressed. The
// theme's sheets draw them.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/segmented.css";
import { controlAttributes, controlState } from "@risinghq/ui/field";
import { rovingTarget } from "@risinghq/ui/roving";
import {
  useContext,
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { FieldContext, GroupField, type FrameProps } from "./field.tsx";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: ReactNode; disabled?: boolean };

const toChoice = (choice: Choice) =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

type PickProps = {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  required?: boolean;
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
};

export type RadioGroupProps = FrameProps & PickProps;
export type SegmentedControlProps = RadioGroupProps;

function Radios({
  kind,
  options,
  value,
  defaultValue,
  onValueChange,
  required,
  "aria-label": ariaLabel,
}: PickProps & { kind: "radio-group" | "segmented-control" }) {
  const ownName = useId();
  const field = useContext(FieldContext);
  const { name, disabled, ...group } = controlAttributes(
    { "aria-label": ariaLabel },
    field,
  );
  const isSegmented = kind === "segmented-control";

  const picked = (option: string) =>
    value === undefined
      ? { defaultChecked: option === defaultValue }
      : { checked: option === value };

  // Radios need a name to be one group. One made up here must not reach the
  // form's data, so it leaves the form.
  return (
    <div
      {...group}
      data-slot={kind}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-required={required || undefined}
      aria-disabled={disabled}
    >
      {options.map(toChoice).map((choice) => {
        const isOff = Boolean(disabled || choice.disabled);
        return (
          <label
            key={choice.value}
            data-slot={isSegmented ? "segmented-control-item" : undefined}
            {...controlState(isOff, false)}
          >
            <input
              type="radio"
              data-slot={isSegmented ? "segmented-control-input" : "radio"}
              name={name ?? ownName}
              form={name || required ? undefined : ""}
              value={choice.value}
              disabled={isOff}
              required={required}
              {...picked(choice.value)}
              onChange={() => onValueChange?.(choice.value)}
            />
            {choice.label}
          </label>
        );
      })}
    </div>
  );
}

function pickParts(props: RadioGroupProps): [FrameProps, PickProps] {
  const {
    options,
    value,
    defaultValue,
    onValueChange,
    required,
    "aria-label": ariaLabel,
    ...frame
  } = props;
  const pick = { options, value, defaultValue, onValueChange, required };
  return [frame, { ...pick, "aria-label": ariaLabel }];
}

export function RadioGroup(props: RadioGroupProps) {
  const [frame, pick] = pickParts(props);
  return (
    <GroupField {...frame}>
      <Radios {...pick} kind="radio-group" />
    </GroupField>
  );
}

export function SegmentedControl(props: SegmentedControlProps) {
  const [frame, pick] = pickParts(props);
  return (
    <GroupField {...frame}>
      <Radios {...pick} kind="segmented-control" />
    </GroupField>
  );
}

export type ToggleProps = Omit<ComponentProps<"button">, "onClick"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};

/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export function Toggle({
  pressed,
  defaultPressed = false,
  onPressedChange,
  ...rest
}: ToggleProps) {
  const [own, setOwn] = useState(defaultPressed);
  const isPressed = pressed ?? own;

  function press() {
    setOwn(!isPressed);
    onPressedChange?.(!isPressed);
  }

  return (
    <button
      {...rest}
      type="button"
      data-slot="toggle"
      aria-pressed={isPressed}
      data-pressed={isPressed ? "" : undefined}
      data-disabled={rest.disabled ? "" : undefined}
      onClick={press}
    />
  );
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
  multiple,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
}: ToggleGroupProps) {
  const [own, setOwn] = useState(defaultValue ?? []);
  const [lastFocused, setLastFocused] = useState<string>();
  const pressed = value ?? own;

  function press(item: string, isPressed: boolean) {
    const kept = multiple ? pressed : [];
    const next = isPressed
      ? [...kept, item]
      : kept.filter((other) => other !== item);
    setOwn(next);
    onValueChange?.(next);
  }

  // The one toggle the Tab key reaches; arrows move among the rest.
  const open = items.filter((item) => !item.disabled);
  const tabStop =
    open.find((item) => item.value === lastFocused) ??
    open.find((item) => pressed.includes(item.value)) ??
    open[0];

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const buttons = event.currentTarget.querySelectorAll("button");
    const target = rovingTarget(event.nativeEvent, buttons);
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  return (
    <div
      role="group"
      aria-label={label}
      data-slot="toggle-group"
      data-orientation="horizontal"
      data-disabled={disabled ? "" : undefined}
      className={className}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => (
        <Toggle
          key={item.value}
          aria-label={item["aria-label"]}
          disabled={disabled || item.disabled}
          tabIndex={item === tabStop ? 0 : -1}
          pressed={pressed.includes(item.value)}
          onPressedChange={(next) => press(item.value, next)}
          onFocus={() => setLastFocused(item.value)}
        >
          {item.label}
        </Toggle>
      ))}
    </div>
  );
}
