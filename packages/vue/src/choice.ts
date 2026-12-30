// Controls that pick from a few visible options: a segmented control and a
// radio group on the browser's own radios, and toggles that stay pressed. The
// theme's sheets draws them.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import "@risinghq/ui/theme/segmented.css";
import { controlState, type ControlProps } from "@risinghq/ui/field";
import { rovingTarget } from "@risinghq/ui/roving";
import {
  h,
  mergeProps,
  nextTick,
  shallowRef,
  useId,
  type ButtonHTMLAttributes,
} from "vue";

import { component, stateful, type Child } from "./component.ts";
import {
  GroupField,
  splitFrame,
  useControl,
  type FrameProps,
} from "./field.ts";
import {
  splitValue,
  useHeld,
  useValue,
  VALUE_PROPS,
  type ValueProps,
} from "./state.ts";

/** One option: a string is both its value and its label. */
export type Choice =
  | string
  | { value: string; label: Child; disabled?: boolean };

type Option = Exclude<Choice, string>;

const toOption = (choice: Choice): Option =>
  typeof choice === "string" ? { value: choice, label: choice } : choice;

type OneOf = {
  options: Choice[];
  required?: boolean;
  /** Names the control when the field has no visible label. */
  "aria-label"?: string;
} & ValueProps<string | null>;

/* @__NO_SIDE_EFFECTS__ */
const radios = (slot: "radio-group" | "segmented-control") =>
  stateful<OneOf & ControlProps>(
    slot,
    (props) => {
      const isSegmented = slot === "segmented-control";
      const control = useControl();
      const ownName = useId();
      const root = shallowRef<HTMLElement>();

      async function onChange(event: Event) {
        const picked = (event.target as HTMLInputElement).value;
        splitValue(props()).report(picked);

        // A press moves the radio itself. An owner that refused moves it back.
        await nextTick();
        const { given } = splitValue(props());
        if (given === undefined) return;
        for (const radio of root.value?.querySelectorAll("input") ?? [])
          radio.checked = radio.value === given;
      }

      return () => {
        const { given, initial, rest } = splitValue(props());
        const { options, required, ...own } = rest;
        const { name, disabled, ...group } = control(own);

        const isOff = (option: Option) => Boolean(disabled || option.disabled);

        function radio(option: Option) {
          const state =
            given === undefined
              ? { "^checked": option.value === initial ? "" : undefined }
              : { checked: option.value === given };
          return h("input", {
            type: "radio",
            "data-slot": isSegmented ? "segmented-control-input" : "radio",
            name: name ?? ownName,
            // Radios need a name to be one group. One made up here must not
            // reach the form's data, so it leaves the form.
            form: name || required ? undefined : "",
            value: option.value,
            disabled: isOff(option),
            required,
            ...state,
          });
        }

        return h(
          "div",
          mergeProps(own as never, {
            ...group,
            "data-slot": slot,
            role: "radiogroup",
            "aria-required": required || undefined,
            "aria-disabled": disabled,
            ref: root,
            onChange,
          }),
          options.map(toOption).map((option) =>
            h(
              "label",
              {
                key: option.value,
                "data-slot": isSegmented ? "segmented-control-item" : undefined,
                ...controlState(isOff(option), false),
              },
              [radio(option), option.label],
            ),
          ),
        );
      };
    },
    ["disabled", "required"],
    VALUE_PROPS,
  );

const Radios = radios("radio-group");
const Segments = radios("segmented-control");

export type RadioGroupProps = FrameProps & OneOf & { id?: string };
export type SegmentedControlProps = RadioGroupProps;

export const RadioGroup = component<RadioGroupProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(GroupField, frame, () => h(Radios, control as never));
  },
  ["disabled", "required"],
);

export const SegmentedControl = component<SegmentedControlProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(GroupField, frame, () => h(Segments, control as never));
  },
  ["disabled", "required"],
);

export type ToggleProps = Omit<ButtonHTMLAttributes, "disabled"> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** What `v-model:pressed` listens with. */
  "onUpdate:pressed"?: (pressed: boolean) => void;
  disabled?: boolean;
  [data: `data-${string}`]: unknown;
};

/** A button that stays pressed. An icon-only toggle needs an aria-label. */
export const Toggle = stateful<ToggleProps>(
  "Toggle",
  (props, { slots }) => {
    const { value: isPressed, change } = useHeld(
      () => props().pressed,
      props().defaultPressed ?? false,
      (next) => {
        const { onPressedChange, "onUpdate:pressed": onUpdate } = props();
        onPressedChange?.(next);
        onUpdate?.(next);
      },
    );

    return () => {
      const {
        pressed: _pressed,
        defaultPressed: _default,
        onPressedChange: _change,
        "onUpdate:pressed": _update,
        ...rest
      } = props();
      return h(
        "button",
        mergeProps(rest as never, {
          "data-slot": "toggle",
          type: "button",
          "aria-pressed": isPressed.value,
          "data-pressed": isPressed.value ? "" : undefined,
          "data-disabled": rest.disabled ? "" : undefined,
          onClick: () => change(!isPressed.value),
        }),
        slots.default?.(),
      );
    };
  },
  ["pressed", "defaultPressed", "disabled"],
);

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
  disabled?: boolean;
  class?: unknown;
} & ValueProps<string[]>;

export const ToggleGroup = stateful<ToggleGroupProps>(
  "ToggleGroup",
  (props) => {
    const { value: pressed, change } = useValue(props, []);
    const lastFocused = shallowRef<string>();

    function press(item: ToggleItem, isPressed: boolean) {
      const kept = props().multiple ? pressed.value : [];
      change(
        isPressed
          ? [...kept, item.value]
          : kept.filter((value) => value !== item.value),
      );
    }

    /** The one toggle the Tab key reaches; arrows move among the rest. */
    function tabStop(items: ToggleItem[]) {
      const open = items.filter((item) => !item.disabled);
      const isLast = (item: ToggleItem) => item.value === lastFocused.value;
      const isPressed = (item: ToggleItem) =>
        pressed.value.includes(item.value);
      return open.find(isLast) ?? open.find(isPressed) ?? open[0];
    }

    function onKeydown(event: KeyboardEvent) {
      const group = event.currentTarget as HTMLElement;
      const target = rovingTarget(event, group.querySelectorAll("button"));
      if (!target) return;
      event.preventDefault();
      target.focus();
    }

    return () => {
      const { rest } = splitValue<string[], ToggleGroupProps>(props());
      const { label, items, multiple: _multiple, disabled, ...root } = rest;
      const stop = tabStop(items);
      return h(
        "div",
        mergeProps(root as never, {
          "aria-label": label,
          "data-slot": "toggle-group",
          role: "group",
          "data-orientation": "horizontal",
          "data-disabled": disabled ? "" : undefined,
          onKeydown,
        }),
        items.map((item) =>
          h(
            Toggle,
            {
              key: item.value,
              "aria-label": item["aria-label"],
              disabled: disabled || item.disabled,
              tabindex: item === stop ? 0 : -1,
              pressed: pressed.value.includes(item.value),
              onPressedChange: (next: boolean) => press(item, next),
              onFocus: () => {
                lastFocused.value = item.value;
              },
            },
            () => [item.label],
          ),
        ),
      );
    };
  },
  ["multiple", "disabled"],
  [...VALUE_PROPS, "items"],
);
