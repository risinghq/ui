// Written by scripts/svelte-from-solid.ts from packages/solid/src/password-field.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";
import type { TextFieldProps } from "../field.ts";

export type PasswordFieldProps = Without<TextFieldProps, "type">;
