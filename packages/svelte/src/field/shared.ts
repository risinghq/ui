import type { ValidityKey } from "@ui-sdk/svelte/field";
import type { InputOptions } from "@ui-sdk/svelte/input";
import type { TextareaOptions } from "@ui-sdk/svelte/textarea";
import type {
  HTMLInputAttributes,
  HTMLTextareaAttributes,
} from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type FrameProps = {
  label?: Content;
  description?: Content;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: Content;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, Content>>;
  name?: string;
  disabled?: boolean;
  class?: string;
};

/** Frame keys a control-specific field must not pass to its control. */
export const FRAME_KEYS = [
  "label",
  "description",
  "error",
  "messages",
  "name",
  "disabled",
  "class",
] as const;

// The input primitive handles input events itself and drops a caller's
// onInput, so edits are read through onValueChange.
export type InputAttrs = Without<
  HTMLInputAttributes,
  "name" | "disabled" | "class" | "onInput"
>;

export type TextFieldProps = FrameProps & InputOptions & InputAttrs;

export type TextareaAttrs = Without<
  HTMLTextareaAttributes,
  "name" | "disabled" | "class" | "onSubmit" | "onInput"
>;

export type TextareaFieldProps = FrameProps & TextareaOptions & TextareaAttrs;
