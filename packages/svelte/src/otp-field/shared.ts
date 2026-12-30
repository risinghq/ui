import { OTPInput } from "@ui-sdk/svelte/otp-input";
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/otp-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type OtpFieldProps = FrameProps &
  Without<
    ComponentProps<typeof OTPInput>,
    "maxLength" | "name" | "disabled" | "class" | "children"
  > & {
    /** How many characters the code has. Defaults to 6. */
    length?: number;
    /** Slots per group; a separator sits between groups. Defaults to 3. */
    group?: number;
  };

/** Splits slot indexes 0..length-1 into runs of `size`. */
export function groups(length: number, size: number): number[][] {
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
