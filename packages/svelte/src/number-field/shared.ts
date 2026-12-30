import type { NumberRules } from "@risinghq/ui/number";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/number-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type NumberFieldProps = FrameProps &
  NumberRules & {
    /** The number, or null for an empty field. */
    value?: number | null;
    defaultValue?: number | null;
    /** Runs as a typed number becomes valid, and on every step. */
    onValueChange?: (value: number | null) => void;
    /** Runs once typing, a press or a drag ends. */
    onValueCommit?: (value: number | null) => void;
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
    required?: boolean;
    placeholder?: string;
    id?: string;
    /** Names the number when the field has no visible label. */
    "aria-label"?: string;
  };
