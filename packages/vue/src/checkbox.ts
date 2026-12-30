// A checkbox and a switch with their label beside them: native checkboxes,
// which the theme's sheets draws.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import { h, mergeProps, nextTick, type InputHTMLAttributes } from "vue";

import { stateful } from "./component.ts";
import { useControl } from "./field.ts";

type Checked = boolean | "indeterminate";

type TickProps<C> = Omit<
  InputHTMLAttributes,
  "type" | "checked" | "disabled" | "class"
> & {
  /** Undefined leaves the state to the control. */
  checked?: C;
  defaultChecked?: C;
  onCheckedChange?: (checked: boolean) => void;
  /** What `v-model` gives and listens with. */
  modelValue?: C;
  "onUpdate:modelValue"?: (checked: boolean) => void;
  /** What `v-model:checked` listens with. */
  "onUpdate:checked"?: (checked: boolean) => void;
  disabled?: boolean;
  class?: unknown;
};

export type CheckboxProps = TickProps<Checked>;
export type SwitchProps = TickProps<boolean>;

/** The state in `props`, and the props left for the element. */
function splitChecked(props: TickProps<Checked>) {
  const {
    checked,
    modelValue,
    defaultChecked,
    onCheckedChange,
    "onUpdate:modelValue": onModel,
    "onUpdate:checked": onChecked,
    class: className,
    ...rest
  } = props;

  function report(next: boolean) {
    onCheckedChange?.(next);
    onModel?.(next);
    onChecked?.(next);
  }

  const given = checked ?? modelValue;
  return { given, initial: defaultChecked, report, className, rest };
}

/* @__NO_SIDE_EFFECTS__ */
const tick = <P extends TickProps<Checked>>(name: string, role?: string) =>
  stateful<P>(
    name,
    (props, { slots }) => {
      const control = useControl();
      const read = () => splitChecked(props());

      async function onChange(event: Event) {
        const el = event.target as HTMLInputElement;
        read().report(el.checked);

        // A press moves the box itself. An owner that refused puts it back.
        await nextTick();
        const { given } = read();
        if (given === undefined) return;
        el.checked = given === true;
        el.indeterminate = given === "indeterminate";
      }

      return () => {
        const { given, initial, className, rest } = read();
        const label = slots.default?.();
        const hasLabel = Boolean(label?.length);

        // A label of its own names it, so the field's label must not.
        const own = hasLabel
          ? { id: rest.id, "aria-labelledby": rest["aria-labelledby"] }
          : { class: className };
        // `^checked` writes the attribute, the state a form's reset returns to.
        const state =
          given === undefined
            ? { "^checked": initial === true ? "" : undefined }
            : { checked: given === true };
        const isMixed = (given ?? initial) === "indeterminate";

        const input = h(
          "input",
          mergeProps(rest as never, {
            ...control(rest as never),
            ...own,
            ...state,
            indeterminate: isMixed || undefined,
            type: "checkbox",
            role,
            "data-slot": role ?? "checkbox",
            onChange,
          }),
        );
        return hasLabel
          ? h("label", { class: className }, [input, label])
          : input;
      };
    },
    ["checked", "defaultChecked", "modelValue", "disabled", "required"],
  );

/** The default slot is the label beside the control. Without one, name the
 * control with aria-label. */
export const Checkbox = tick<CheckboxProps>("Checkbox");

/** A checkbox that reads as on or off, labelled the same way. */
export const Switch = tick<SwitchProps>("Switch", "switch");
