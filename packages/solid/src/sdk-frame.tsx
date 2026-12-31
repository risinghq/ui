// The labelled frame around a control that still runs on @ui-sdk, which reads
// its label and errors from @ui-sdk's own field. Every other control uses
// FormField.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import type { JSX } from "@solidjs/web";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/solid/field";
import { For, Show, children } from "solid-js";

import type { FrameProps, ValidityKey } from "./field.tsx";

export function SdkField(props: FrameProps & { children: JSX.Element }) {
  const error = children(() => props.error);
  const messages = () =>
    Object.entries(props.messages ?? {}) as [ValidityKey, JSX.Element][];
  return (
    <Field
      name={props.name}
      disabled={props.disabled}
      invalid={error() ? true : undefined}
      class={props.class}
    >
      <Show when={props.label}>
        {(label) => <FieldLabel>{label()}</FieldLabel>}
      </Show>
      {props.children}
      <Show when={props.description}>
        {(text) => <FieldDescription>{text()}</FieldDescription>}
      </Show>
      <Show when={error()}>
        <FieldError match>{error()}</FieldError>
      </Show>
      <For each={messages()}>
        {([key, message]) => <FieldError match={key}>{message}</FieldError>}
      </For>
    </Field>
  );
}
