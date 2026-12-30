// A labelled @ui-sdk one-time code input, painted by the theme's
// sheets.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/otp-field.css";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@ui-sdk/react/otp-input";
import { Fragment, type ComponentProps } from "react";

import type { FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type OtpFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof OTPInput>,
    "maxLength" | "name" | "disabled" | "className" | "children"
  > & {
    /** How many characters the code has. Defaults to 6. */
    length?: number;
    /** Slots per group; a separator sits between groups. Defaults to 3. */
    group?: number;
  };

/** Splits slot indexes 0..length-1 into runs of `size`. */
function groups(length: number, size: number): number[][] {
  const runs: number[][] = [];
  for (let start = 0; start < length; start += size) {
    runs.push(
      Array.from(
        { length: Math.min(size, length - start) },
        (_, i) => start + i,
      ),
    );
  }
  return runs;
}

export function OtpField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  length = 6,
  group = 3,
  ...input
}: OtpFieldProps) {
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <OTPInput {...input} maxLength={length} name={name} disabled={disabled}>
        {groups(length, group).map((run, i) => (
          <Fragment key={run[0]}>
            {i > 0 ? <OTPInputSeparator /> : null}
            <OTPInputGroup>
              {run.map((index) => (
                <OTPInputSlot key={index} index={index} />
              ))}
            </OTPInputGroup>
          </Fragment>
        ))}
      </OTPInput>
    </SdkField>
  );
}
