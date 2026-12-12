import type { ValidityKey } from "@ui-sdk/svelte/field";
import type { ClassValue } from "svelte/elements";

import type { Child } from "../types.ts";

export type FrameProps = {
  label?: Child;
  description?: Child;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: Child;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, Child>>;
  name?: string;
  disabled?: boolean;
  class?: ClassValue;
};

/** The frame's own props, split from the control's. */
export function splitFrame<P extends FrameProps>(props: P) {
  const {
    label,
    description,
    error,
    messages,
    name,
    disabled,
    class: cls,
    ...control
  } = props;
  return {
    frame: { label, description, error, messages, name, disabled, class: cls },
    control,
  };
}
