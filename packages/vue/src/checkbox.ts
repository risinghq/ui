// A checkbox and a switch with their label beside them, on @ui-sdk and
// painted by the theme's components.css, which draws the check mark.

import "@risinghq/ui/theme/components.css";
import {
  Checkbox as BaseCheckbox,
  CheckboxIndicator,
} from "@ui-sdk/vue/checkbox";
import { Switch as BaseSwitch, SwitchThumb } from "@ui-sdk/vue/switch";
import { h, type Slots, type VNode } from "vue";

import { component, type PropsOf } from "./component.ts";

/** The default slot is the label beside the control. Without one, name the
 * control with aria-label. */
function labelled(slots: Slots, className: unknown, control: VNode) {
  const label = slots.default?.();
  if (!label?.length) return control;
  return h("label", { class: className }, [control, ...label]);
}

export type CheckboxProps = Omit<PropsOf<typeof BaseCheckbox>, "class"> & {
  class?: unknown;
};

export const Checkbox = component<CheckboxProps>(
  ({ class: className, ...props }, { slots }) =>
    labelled(
      slots,
      className,
      h(BaseCheckbox, props, () => [h(CheckboxIndicator)]),
    ),
);

export type SwitchProps = Omit<PropsOf<typeof BaseSwitch>, "class"> & {
  class?: unknown;
};

export const Switch = component<SwitchProps>(
  ({ class: className, ...props }, { slots }) =>
    labelled(
      slots,
      className,
      h(BaseSwitch, props, () => [h(SwitchThumb)]),
    ),
);
