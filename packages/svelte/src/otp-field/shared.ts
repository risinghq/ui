import type { CodePattern } from "@risinghq/ui/code";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/otp-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type OtpFieldProps = FrameProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Runs with the whole code once every slot is full. */
  onValueCommit?: (value: string) => void;
  /** How many characters the code has. Defaults to 6. */
  length?: number;
  /** Slots per group; a dash sits between groups. Defaults to 3. */
  group?: number;
  /** What a slot takes: digits by default, or a regular expression that each
   * character must match. */
  pattern?: CodePattern;
  required?: boolean;
  id?: string;
  /** Names the code when the field has no visible label. */
  "aria-label"?: string;
};
