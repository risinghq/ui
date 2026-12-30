// Written by scripts/vue-from-solid.ts from packages/solid/src/time-field.tsx.
// Change that file and run `bun run vue`.

// A labelled @ui-sdk time input: hours and minutes typed segment by segment,
// on the 12 or 24 hour clock of the page's language.

import { TimeInput } from "@ui-sdk/vue/time-input";

import { component, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/date.css";
import { h, omit } from "./part.ts";
import { FRAME_KEYS, type FrameProps } from "./sdk-frame.ts";
import { SdkField } from "./sdk-frame.ts";

export type TimeFieldProps = FrameProps &
  Omit<PropsOf<typeof TimeInput>, "name" | "disabled" | "class" | "children">;

export const TimeField = component<TimeFieldProps>((props, { slots }) => {
  const rest = () => omit(props, ...FRAME_KEYS);
  return h(SdkField, { ...props }, () => [
    h(
      TimeInput,
      { ...rest(), name: props.name, disabled: props.disabled },
      () => [slots.default?.()],
    ),
  ]);
});
