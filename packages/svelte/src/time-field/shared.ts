import type { TimeInput } from "@ui-sdk/svelte/time-input";
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/time-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type TimeFieldProps = FrameProps &
  Without<
    ComponentProps<typeof TimeInput>,
    "name" | "disabled" | "class" | "children"
  >;
