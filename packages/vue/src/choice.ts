// Controls that pick from a few visible options, on @ui-sdk: a segmented
// control and a radio group that keep one value, and toggles that stay pressed.

import "@risinghq/ui/theme/components.css";
import {
  Radio,
  RadioGroup as BaseRadioGroup,
  RadioIndicator,
} from "@ui-sdk/vue/radio";
import {
  SegmentedControl as BaseSegmented,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/vue/segmented-control";
import {
  Toggle as BaseToggle,
  ToggleGroup as BaseToggleGroup,
} from "@ui-sdk/vue/toggle";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";
import { frame, splitFrame, type FrameProps } from "./field.ts";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: Child; disabled?: boolean };

const toChoice = (choice: Choice) =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

type OneOf = FrameProps & {
  options: Choice[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  required?: boolean;
};

export type SegmentedControlProps = OneOf & {
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
};

export const SegmentedControl = component<SegmentedControlProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { options, value, defaultValue, ...segmented } = control;
    return frame(
      f,
      h(
        BaseSegmented,
        {
          ...segmented,
          value: value ?? undefined,
          defaultValue: defaultValue ?? undefined,
          disabled: f.disabled,
        },
        () => [
          h(SegmentedControlIndicator),
          ...options.map(toChoice).map((choice) =>
            h(
              SegmentedControlItem,
              {
                key: choice.value,
                value: choice.value,
                disabled: choice.disabled,
              },
              () => [choice.label],
            ),
          ),
        ],
      ),
    );
  },
  ["disabled"],
);

export type RadioGroupProps = OneOf;

export const RadioGroup = component<RadioGroupProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { options, ...group } = control;
    return frame(
      f,
      h(BaseRadioGroup, { ...group, disabled: f.disabled, name: f.name }, () =>
        options
          .map(toChoice)
          .map((choice) =>
            h("label", { key: choice.value }, [
              h(
                Radio,
                { value: choice.value, disabled: choice.disabled },
                () => [h(RadioIndicator)],
              ),
              choice.label,
            ]),
          ),
      ),
    );
  },
  ["disabled"],
);

export type ToggleProps = PropsOf<typeof BaseToggle>;

/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export const Toggle = BaseToggle;

export type ToggleItem = {
  value: string;
  label: Child;
  /** Names a toggle whose label is an icon or a glyph. */
  "aria-label"?: string;
  disabled?: boolean;
};

export type ToggleGroupProps = {
  /** Names the group. */
  label: string;
  items: ToggleItem[];
  /** Lets more than one toggle be pressed. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  class?: unknown;
};

export const ToggleGroup = component<ToggleGroupProps>(
  ({ label, items, ...group }) =>
    h(BaseToggleGroup, { "aria-label": label, ...group }, () =>
      items.map((item) =>
        h(
          BaseToggle,
          {
            key: item.value,
            value: item.value,
            "aria-label": item["aria-label"],
            disabled: item.disabled,
          },
          () => [item.label],
        ),
      ),
    ),
  ["multiple", "disabled"],
);
