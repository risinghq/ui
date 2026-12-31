// The browser's own select with a label, drawn from a list of options.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/select.css";
import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
import { holdText, showText } from "@risinghq/ui/held";
import {
  needsEmptyRow,
  isGroup,
  isSeparator,
  toOption,
  type Option,
  type OptionEntry,
  type OptionGroup,
} from "@risinghq/ui/options";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  createEffect,
  createSignal,
  omit,
  useContext,
} from "solid-js";

import {
  FieldContext,
  FormField,
  FRAME_KEYS,
  type FrameProps,
} from "./field.tsx";

type Picked = {
  /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
  options: readonly OptionEntry[];
  /** The picked value. Null shows the placeholder. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** What it says until a value is picked. */
  placeholder?: string;
};

export type SelectProps = FrameProps &
  Picked & { id?: string; ref?: JSX.Ref<HTMLSelectElement> } & Omit<
    JSX.SelectHTMLAttributes<HTMLSelectElement>,
    keyof FrameProps | keyof Picked | "id" | "ref" | "multiple" | "children"
  >;

function Choice(props: { option: Option | string; first?: string | null }) {
  const option = () => toOption(props.option);
  return (
    <option
      value={option().value}
      disabled={option().disabled}
      defaultSelected={option().value === props.first}
    >
      {option().label}
    </option>
  );
}

function Group(props: { group: OptionGroup; first?: string | null }) {
  return (
    <optgroup label={props.group.label}>
      <For each={props.group.items}>
        {(option) => <Choice option={option} first={props.first} />}
      </For>
    </optgroup>
  );
}

function Entry(props: { entry: OptionEntry; first?: string | null }) {
  const entry = props.entry;
  if (isGroup(entry)) return <Group group={entry} first={props.first} />;
  if (isSeparator(entry)) return <hr />;
  return <Choice option={entry} first={props.first} />;
}

type ControlOwnProps = Omit<SelectProps, keyof FrameProps>;

function Control(props: ControlOwnProps) {
  const rest = omit(
    props,
    "options",
    "value",
    "defaultValue",
    "onValueChange",
    "placeholder",
    "ref",
  );
  const field = useContext(FieldContext);
  const [select, setSelect] = createSignal<HTMLSelectElement>();
  const first = () => props.value ?? props.defaultValue;

  createEffect(select, (el) =>
    el
      ? holdText(el, {
          held: () => props.value,
          report: (value) => props.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: select(), held: props.value, options: props.options }),
    ({ el, held }) => {
      if (el) showText(el, held);
    },
  );

  return (
    <div data-slot="select">
      <select
        data-slot="input"
        {...rest}
        {...controlAttributes(rest as ControlProps, field())}
        ref={[setSelect, props.ref]}
      >
        <Show when={needsEmptyRow(props.options, props.placeholder, first())}>
          <option value="" hidden>
            {props.placeholder}
          </option>
        </Show>
        <For each={props.options}>
          {(entry) => <Entry entry={entry} first={first()} />}
        </For>
      </select>
    </div>
  );
}

export function Select(props: SelectProps) {
  const rest = omit(props, ...FRAME_KEYS) as ControlOwnProps;
  return (
    <FormField {...props}>
      <Control {...rest} />
    </FormField>
  );
}
