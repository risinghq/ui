// A checkbox and a switch with their label beside them: native checkboxes,
// which the theme's sheets draw.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
import { holdTick, showTick, type Ticked } from "@risinghq/ui/held";
import type { JSX } from "@solidjs/web";
import {
  Show,
  createEffect,
  createSignal,
  omit,
  useContext,
  children,
} from "solid-js";

import { FieldContext } from "./field.tsx";

type TickProps<State> = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "type" | "role" | "checked" | "defaultChecked" | "disabled" | "ref" | "class"
> & {
  /** Undefined leaves the state to the control. */
  checked?: State;
  defaultChecked?: State;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: JSX.Element;
  class?: string;
};

export type CheckboxProps = TickProps<Ticked>;
export type SwitchProps = TickProps<boolean>;

function Tick(props: TickProps<Ticked> & { kind: "checkbox" | "switch" }) {
  const rest = omit(
    props,
    "kind",
    "checked",
    "defaultChecked",
    "onCheckedChange",
    "children",
    "class",
  );
  const label = children(() => props.children);
  const around = useContext(FieldContext);
  const [box, setBox] = createSignal<HTMLInputElement>();

  // A label of its own names it, so the field's label must not.
  const field = () =>
    label() ? { ...around(), id: undefined, labelId: undefined } : around();

  createEffect(box, (el) =>
    el
      ? holdTick(el, {
          held: () => props.checked,
          report: (checked) => props.onCheckedChange?.(checked),
        })
      : undefined,
  );
  createEffect(
    () => ({
      el: box(),
      held: props.checked,
      initial: props.defaultChecked,
    }),
    ({ el, held, initial }) => {
      if (el) showTick(el, held, initial);
    },
  );

  // The attribute draws the first state, and a form's reset returns to it.
  const control = (
    <input
      {...rest}
      {...controlAttributes(rest as ControlProps, field())}
      class={label() ? undefined : props.class}
      type="checkbox"
      role={props.kind === "switch" ? "switch" : undefined}
      data-slot={props.kind}
      defaultChecked={(props.checked ?? props.defaultChecked) === true}
      ref={setBox}
    />
  );
  return (
    <Show when={label()} fallback={control}>
      <label class={props.class}>
        {control}
        {label()}
      </label>
    </Show>
  );
}

export function Checkbox(props: CheckboxProps) {
  return <Tick {...props} kind="checkbox" />;
}

/** A checkbox that reads as on or off, labelled the same way. */
export function Switch(props: SwitchProps) {
  return <Tick {...props} kind="switch" />;
}
