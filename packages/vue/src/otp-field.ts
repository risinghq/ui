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
} from "@ui-sdk/vue/otp-input";
import { h } from "vue";

import { component, type PropsOf } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { sdkFrame } from "./sdk-frame.ts";

export type OtpFieldProps = FrameProps &
  Omit<
    PropsOf<typeof OTPInput>,
    "maxLength" | "name" | "disabled" | "class"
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

export const OtpField = component<OtpFieldProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { length = 6, group = 3, ...input } = control;
    return sdkFrame(
      f,
      h(
        OTPInput,
        { ...input, maxLength: length, name: f.name, disabled: f.disabled },
        () =>
          groups(length, group).flatMap((run, i) => [
            i > 0 ? h(OTPInputSeparator, { key: `sep-${run[0]}` }) : null,
            h(OTPInputGroup, { key: run[0] }, () =>
              run.map((index) => h(OTPInputSlot, { key: index, index })),
            ),
          ]),
      ),
    );
  },
  ["disabled"],
);
