import { NumberInput } from "@ui-sdk/svelte/number-input";
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/number-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type NumberFieldProps = FrameProps &
  Without<
    ComponentProps<typeof NumberInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    /** Drag the label sideways to change the value. */
    scrub?: boolean;
    /** Shows the minus and plus buttons. On by default. */
    steppers?: boolean;
  };
