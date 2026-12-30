// A checkbox and a switch with their label beside them, on @ui-sdk and
// painted by the theme's sheets, which draws the check mark.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import type { JSX } from "@solidjs/web";
import {
  Checkbox as BaseCheckbox,
  CheckboxIndicator,
} from "@ui-sdk/solid/checkbox";
import { Switch as BaseSwitch, SwitchThumb } from "@ui-sdk/solid/switch";
import { Show, omit, type ComponentProps } from "solid-js";

type Labelled = {
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: JSX.Element;
  class?: string;
};

export type CheckboxProps = Omit<
  ComponentProps<typeof BaseCheckbox>,
  "children"
> &
  Labelled;

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, "children", "class");
  const control = (
    <BaseCheckbox {...rest}>
      <CheckboxIndicator />
    </BaseCheckbox>
  );
  return (
    <Show when={props.children} fallback={control}>
      <label class={props.class}>
        {control}
        {props.children}
      </label>
    </Show>
  );
}

export type SwitchProps = Omit<ComponentProps<typeof BaseSwitch>, "children"> &
  Labelled;

export function Switch(props: SwitchProps) {
  const rest = omit(props, "children", "class");
  const control = (
    <BaseSwitch {...rest}>
      <SwitchThumb />
    </BaseSwitch>
  );
  return (
    <Show when={props.children} fallback={control}>
      <label class={props.class}>
        {control}
        {props.children}
      </label>
    </Show>
  );
}
