// The browser's own select with a label, drawn from a list of options.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/select.css";
import { holdText, showText } from "@risinghq/ui/held";
import {
  isGroup,
  isSeparator,
  needsEmptyRow,
  toOption,
  type Option,
  type OptionEntry,
} from "@risinghq/ui/options";
import {
  h,
  mergeProps,
  onMounted,
  onUnmounted,
  onUpdated,
  shallowRef,
  type SelectHTMLAttributes,
} from "vue";

import { component, stateful } from "./component.ts";
import { FormField, splitFrame, useControl, type FrameProps } from "./field.ts";
import { entryKeys } from "./list-keys.ts";
import { splitValue, VALUE_PROPS, type ValueProps } from "./state.ts";

type Picked = Omit<
  ValueProps<string | null>,
  "onValueChange" | "onUpdate:value" | "onUpdate:modelValue"
> & {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  onValueChange?: (value: string) => void;
  "onUpdate:value"?: (value: string) => void;
  "onUpdate:modelValue"?: (value: string) => void;
  /** What it says until a value is picked. */
  placeholder?: string;
};

export type SelectProps = FrameProps &
  Picked &
  Omit<
    SelectHTMLAttributes,
    keyof FrameProps | keyof Picked | "multiple" | "disabled"
  >;

function choice(option: Option | string, first?: string | null) {
  const { value, label, disabled } = toOption(option);
  // `^selected` writes the attribute, the option a form's reset returns to.
  const selected = value === first ? "" : undefined;
  return h(
    "option",
    { key: value, value, disabled, "^selected": selected },
    label,
  );
}

function row(entry: OptionEntry, key: string, first?: string | null) {
  if (isSeparator(entry)) return h("hr", { key });
  if (!isGroup(entry)) return choice(entry, first);
  const options = entry.items.map((option) => choice(option, first));
  return h("optgroup", { key, label: entry.label }, options);
}

type ControlOwnProps = Omit<SelectProps, keyof FrameProps>;

const Control = stateful<ControlOwnProps>(
  "SelectControl",
  (props) => {
    const control = useControl();
    const read = () =>
      splitValue(props() as ControlOwnProps & ValueProps<string | null>);
    const element = shallowRef<HTMLSelectElement>();
    const show = () => showText(element.value!, read().given);

    let release = () => {};
    onMounted(() => {
      release = holdText(element.value!, {
        held: () => read().given,
        report: (value) => read().report(value),
      });
      show();
    });
    onUpdated(show);
    onUnmounted(() => release());

    return () => {
      const { given, initial, rest } = read();
      const { options, placeholder, ...attributes } = rest;
      const keys = entryKeys(options);
      const first = given ?? initial;
      return h("div", { "data-slot": "select" }, [
        h(
          "select",
          mergeProps({ "data-slot": "input", ...attributes } as never, {
            ...control(attributes as never),
            ref: element,
          }),
          [
            needsEmptyRow(options, placeholder, first)
              ? h(
                  "option",
                  { key: "placeholder:", value: "", hidden: true },
                  placeholder,
                )
              : null,
            ...options.map((entry, index) => row(entry, keys[index]!, first)),
          ],
        ),
      ]);
    };
  },
  ["disabled", "required"],
  [...VALUE_PROPS, "options", "placeholder"],
);

export const Select = component<SelectProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(FormField, { ...frame, id: props.id }, () =>
      h(Control, control as never),
    );
  },
  ["disabled", "required"],
);
