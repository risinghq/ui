import {
  type ValidityKey,
  type FieldState,
  NO_FIELD,
} from "@risinghq/ui/field";
import type { Text } from "@risinghq/ui/held";
import type {
  HTMLInputAttributes,
  HTMLTextareaAttributes,
  HTMLAttributes,
} from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";
import { createContext } from "../part.ts";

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

/** What a control reads from the field around it, if there is one. */
export const FieldContext = createContext<() => FieldState>(() => NO_FIELD);

export type FormFieldProps = FrameProps & {
  /** The id of the control, when it needs one you know. */
  id?: string;
  children?: Content;
};

export type TextValue = {
  value?: Text;
  defaultValue?: Text;
  onValueChange?: (value: string) => void;
};

export type InputProps = Without<
  HTMLInputAttributes,
  "value" | "defaultValue" | "disabled" | "ref"
> &
  TextValue & { disabled?: boolean; ref?: (el: HTMLInputElement) => void };

export type TextareaProps = Without<
  HTMLTextareaAttributes,
  "value" | "defaultValue" | "disabled" | "ref" | "rows" | "style"
> &
  TextValue & {
    /** The lines it starts with. It grows from there. */
    rows?: number;
    disabled?: boolean;
    style?: string;
    ref?: (el: HTMLTextAreaElement) => void;
  };

export type InputGroupProps = Without<
  HTMLAttributes<HTMLDivElement>,
  "onMouseDown"
>;

export type Framed<P> = FrameProps & { id?: string } & Without<
    P,
    "id" | "name" | "disabled" | "class"
  >;

export type TextFieldProps = Framed<InputProps>;

export type TextareaFieldProps = Framed<TextareaProps>;
