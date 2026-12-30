// A labelled @ui-sdk time input: hours and minutes typed segment by segment,
// on the 12 or 24 hour clock of the page's language.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/date.css";
import { TimeInput } from "@ui-sdk/solid/time-input";
import { omit, type ComponentProps } from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type TimeFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof TimeInput>,
    "name" | "disabled" | "class" | "children"
  >;

export function TimeField(props: TimeFieldProps) {
  const rest = omit(props, ...FRAME_KEYS);
  return (
    <SdkField {...props}>
      <TimeInput {...rest} name={props.name} disabled={props.disabled} />
    </SdkField>
  );
}
