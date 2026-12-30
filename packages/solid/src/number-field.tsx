// A labelled @ui-sdk number input with steppers, painted by the theme's
// sheets. web.css draws the minus and plus icons.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/number-field.css";
import { FieldLabel } from "@ui-sdk/solid/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
} from "@ui-sdk/solid/number-input";
import { Show, omit, type ComponentProps } from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type NumberFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof NumberInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
  };

export function NumberField(props: NumberFieldProps) {
  const rest = omit(props, ...FRAME_KEYS, "scrub", "steppers");
  const steppers = () => props.steppers !== false;
  return (
    <SdkField {...props} label={props.scrub ? undefined : props.label}>
      <NumberInput {...rest} name={props.name} disabled={props.disabled}>
        <Show when={props.scrub && props.label}>
          <NumberInputScrubArea>
            <FieldLabel>{props.label}</FieldLabel>
          </NumberInputScrubArea>
        </Show>
        <NumberInputGroup>
          <Show when={steppers()}>
            <NumberInputDecrement />
          </Show>
          <NumberInputControl />
          <Show when={steppers()}>
            <NumberInputIncrement />
          </Show>
        </NumberInputGroup>
      </NumberInput>
    </SdkField>
  );
}
