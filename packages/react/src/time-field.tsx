// A labelled @ui-sdk time input: hours and minutes typed segment by segment,
// on the 12 or 24 hour clock of the page's language.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/date.css";
import { TimeInput } from "@ui-sdk/react/time-input";
import type { ComponentProps } from "react";

import type { FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type TimeFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof TimeInput>,
    "name" | "disabled" | "className" | "children"
  >;

export function TimeField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...input
}: TimeFieldProps) {
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <TimeInput {...input} name={name} disabled={disabled} />
    </SdkField>
  );
}
