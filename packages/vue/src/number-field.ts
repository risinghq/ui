// A labelled @ui-sdk number input with steppers, painted by the theme's
// sheets. web.css draws the minus and plus icons.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/number-field.css";
import { FieldLabel } from "@ui-sdk/vue/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "@ui-sdk/vue/number-input";
import { h } from "vue";

import { component, type PropsOf } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { sdkFrame } from "./sdk-frame.ts";

export type NumberFieldProps = FrameProps &
  Omit<PropsOf<typeof NumberInput>, "name" | "disabled" | "class"> & {
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
  };

export const NumberField = component<NumberFieldProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { scrub, steppers = true, ...input } = control;
    const label = f.label;
    return sdkFrame(
      { ...f, label: scrub ? undefined : label },
      h(NumberInput, { ...input, name: f.name, disabled: f.disabled }, () => [
        scrub && label
          ? h(NumberInputScrubArea, () => [h(FieldLabel, () => [label])])
          : null,
        h(NumberInputGroup, () => [
          steppers ? h(NumberInputDecrement) : null,
          h(NumberInputControl),
          steppers ? h(NumberInputIncrement) : null,
        ]),
      ]),
    );
  },
  ["disabled", "scrub", "steppers"],
);
