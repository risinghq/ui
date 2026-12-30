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
} from "@ui-sdk/solid/otp-input";
import { For, Show, omit, type ComponentProps } from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
import { SdkField } from "./sdk-frame.tsx";

export type OtpFieldProps = FrameProps &
  Omit<
    ComponentProps<typeof OTPInput>,
    "maxLength" | "name" | "disabled" | "class" | "children"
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

export function OtpField(props: OtpFieldProps) {
  const rest = omit(props, ...FRAME_KEYS, "length", "group");
  const runs = () => groups(props.length ?? 6, props.group ?? 3);
  return (
    <SdkField {...props}>
      <OTPInput
        {...rest}
        maxLength={props.length ?? 6}
        name={props.name}
        disabled={props.disabled}
      >
        <For each={runs()}>
          {(run, i) => (
            <>
              <Show when={i() > 0}>
                <OTPInputSeparator />
              </Show>
              <OTPInputGroup>
                <For each={run}>
                  {(index) => <OTPInputSlot index={index} />}
                </For>
              </OTPInputGroup>
            </>
          )}
        </For>
      </OTPInput>
    </SdkField>
  );
}
