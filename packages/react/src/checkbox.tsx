// A checkbox and a switch with their label beside them, on @ui-sdk and
// painted by the theme's sheets, which draws the check mark.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import {
  Checkbox as BaseCheckbox,
  CheckboxIndicator,
} from "@ui-sdk/react/checkbox";
import { Switch as BaseSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import type { ComponentProps, ReactNode } from "react";

type Labelled = {
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: ReactNode;
  className?: string;
};

function Labelled({
  className,
  children,
  control,
}: Labelled & { control: ReactNode }) {
  if (!children) return control;
  return (
    <label className={className}>
      {control}
      {children}
    </label>
  );
}

export type CheckboxProps = Omit<
  ComponentProps<typeof BaseCheckbox>,
  "children" | "className"
> &
  Labelled;

export function Checkbox({ children, className, ...props }: CheckboxProps) {
  const control = (
    <BaseCheckbox {...props}>
      <CheckboxIndicator />
    </BaseCheckbox>
  );
  return (
    <Labelled className={className} control={control}>
      {children}
    </Labelled>
  );
}

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch>,
  "children" | "className"
> &
  Labelled;

export function Switch({ children, className, ...props }: SwitchProps) {
  const control = (
    <BaseSwitch {...props}>
      <SwitchThumb />
    </BaseSwitch>
  );
  return (
    <Labelled className={className} control={control}>
      {children}
    </Labelled>
  );
}
