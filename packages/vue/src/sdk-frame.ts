// The frame of a labelled field for the controls that run on @ui-sdk, whose
// Field ties the label, description and errors to them.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/vue/field";
import { h } from "vue";

import { component, type Child } from "./component.ts";
import type { FrameProps, ValidityKey } from "./field.ts";

export type { FrameProps } from "./field.ts";

/** The props that are the frame's, for a control to leave out. */
export const FRAME_KEYS = [
  "label",
  "description",
  "error",
  "messages",
  "name",
  "disabled",
  "class",
] as const;

export function sdkFrame(props: FrameProps, control: Child) {
  const { label, description, error, messages, name, disabled } = props;
  const entries = Object.entries(messages ?? {}) as [ValidityKey, Child][];
  return h(
    Field,
    { name, disabled, invalid: error ? true : undefined, class: props.class },
    () => [
      label ? h(FieldLabel, () => [label]) : null,
      control,
      description ? h(FieldDescription, () => [description]) : null,
      error ? h(FieldError, { match: true }, () => [error]) : null,
      ...entries.map(([key, message]) =>
        h(FieldError, { key, match: key }, () => [message]),
      ),
    ],
  );
}

/** The frame as a component, around the control in its slot. */
export const FormField = component<FrameProps>(
  (props, { slots }) => sdkFrame(props, slots.default?.()),
  ["disabled"],
);
