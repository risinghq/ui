// Controls that pick from a few visible options: a segmented control and a
// radio group on the browser's own radios, and toggles that stay pressed. The
// theme's sheets draw them.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/segmented.css";
import {
  controlAttributes,
  controlState,
  type ControlProps,
} from "@risinghq/ui/field";
import { holdPick, showPick } from "@risinghq/ui/held";
import { rovingTarget } from "@risinghq/ui/roving";
import type { JSX } from "@solidjs/web";
import {
  For,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  untrack,
  useContext,
  createMemo,
} from "solid-js";

import { FieldContext, GroupField, type FrameProps } from "./field.tsx";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: JSX.Element; disabled?: boolean };

const toChoice = (choice: Choice) =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

export type RadioGroupProps = FrameProps & {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  required?: boolean;
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
};

export type SegmentedControlProps = RadioGroupProps;

type RadiosProps = RadioGroupProps & {
  kind: "radio-group" | "segmented-control";
};

function Radios(props: RadiosProps) {
  const ownName = createUniqueId();
  const field = useContext(FieldContext);
  const [group, setGroup] = createSignal<HTMLElement>();

  const isSegmented = () => props.kind === "segmented-control";
  const control = () =>
    controlAttributes(
      { "aria-label": props["aria-label"] } as ControlProps,
      field(),
    );
  const isOff = (isOwnOff?: boolean) => Boolean(control().disabled || isOwnOff);
  const first = () => props.value ?? props.defaultValue;

  createEffect(group, (el) =>
    el
      ? holdPick(el, {
          held: () => props.value,
          report: (value) => props.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: group(), held: props.value }),
    ({ el, held }) => {
      if (el) showPick(el, held);
    },
  );

  // Radios need a name to be one group. One made up here must not reach the
  // form's data, so it leaves the form.
  return (
    <div
      id={control().id}
      data-slot={props.kind}
      role="radiogroup"
      aria-label={props["aria-label"]}
      aria-labelledby={control()["aria-labelledby"]}
      aria-describedby={control()["aria-describedby"]}
      aria-invalid={control()["aria-invalid"]}
      aria-required={props.required ? "true" : undefined}
      aria-disabled={control().disabled ? "true" : undefined}
      data-disabled={control()["data-disabled"]}
      data-invalid={control()["data-invalid"]}
      ref={setGroup}
    >
      <For each={props.options.map(toChoice)}>
        {(choice) => (
          <label
            data-slot={isSegmented() ? "segmented-control-item" : undefined}
            {...controlState(isOff(choice.disabled), false)}
          >
            <input
              type="radio"
              data-slot={isSegmented() ? "segmented-control-input" : "radio"}
              name={control().name ?? ownName}
              form={control().name || props.required ? undefined : ""}
              value={choice.value}
              disabled={isOff(choice.disabled)}
              required={props.required}
              defaultChecked={choice.value === first()}
            />
            {choice.label}
          </label>
        )}
      </For>
    </div>
  );
}

export function RadioGroup(props: RadioGroupProps) {
  return (
    <GroupField {...props}>
      <Radios {...props} kind="radio-group" />
    </GroupField>
  );
}

export function SegmentedControl(props: SegmentedControlProps) {
  return (
    <GroupField {...props}>
      <Radios {...props} kind="segmented-control" />
    </GroupField>
  );
}

export type ToggleProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "disabled"
> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
};

/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export function Toggle(props: ToggleProps) {
  const rest = omit(props, "pressed", "defaultPressed", "onPressedChange");
  const [own, setOwn] = createSignal(
    untrack(() => props.defaultPressed ?? false),
  );
  const isPressed = () => props.pressed ?? own();

  function press() {
    const next = !isPressed();
    setOwn(next);
    props.onPressedChange?.(next);
  }

  return (
    <button
      {...rest}
      type="button"
      data-slot="toggle"
      aria-pressed={isPressed() ? "true" : "false"}
      data-pressed={isPressed() ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      onClick={press}
    />
  );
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
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue ?? []));
  const [lastFocused, setLastFocused] = createSignal<string>();
  const pressed = () => props.value ?? own();

  function press(value: string, isPressed: boolean) {
    const kept = props.multiple ? pressed() : [];
    const next = isPressed
      ? [...kept, value]
      : kept.filter((other) => other !== value);
    setOwn(next);
    props.onValueChange?.(next);
  }

  const items = createMemo(() => props.items);
  /** The one toggle the Tab key reaches; arrows move among the rest. */
  const tabStop = () => {
    const open = items().filter((item) => !item.disabled);
    const stop =
      open.find((item) => item.value === lastFocused()) ??
      open.find((item) => pressed().includes(item.value)) ??
      open[0];
    return stop?.value;
  };

  function onKeyDown(event: KeyboardEvent) {
    const group = event.currentTarget as HTMLElement;
    const target = rovingTarget(event, group.querySelectorAll("button"));
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  return (
    <div
      role="group"
      aria-label={props.label}
      data-slot="toggle-group"
      data-orientation="horizontal"
      data-disabled={props.disabled ? "" : undefined}
      class={props.class}
      onKeyDown={onKeyDown}
    >
      <For each={items()}>
        {(item) => (
          <Toggle
            aria-label={item["aria-label"]}
            disabled={props.disabled || item.disabled}
            tabindex={item.value === tabStop() ? 0 : -1}
            pressed={pressed().includes(item.value)}
            onPressedChange={(next) => press(item.value, next)}
            onFocus={() => setLastFocused(item.value)}
          >
            {item.label}
          </Toggle>
        )}
      </For>
    </div>
  );
}
