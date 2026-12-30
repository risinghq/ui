import { PasswordInput } from "@ui-sdk/svelte/password-input";
import type { ComponentProps } from "svelte";

import type { Without } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/password-field.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type PasswordFieldProps = FrameProps &
  Without<
    ComponentProps<typeof PasswordInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    placeholder?: string;
  };
