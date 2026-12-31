// A checkbox and a switch with their label beside them: native checkboxes,
// which the theme's sheets draw.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/checkbox.css";
import { controlAttributes } from "@risinghq/ui/field";
import type { Ticked } from "@risinghq/ui/held";
import {
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
} from "react";

import { FieldContext } from "./field.tsx";

type TickProps<State> = Omit<
  ComponentProps<"input">,
  "type" | "role" | "checked" | "defaultChecked" | "ref"
> & {
  /** Undefined leaves the state to the control. */
  checked?: State;
  defaultChecked?: State;
  onCheckedChange?: (checked: boolean) => void;
  /** The label beside the control. Without it, name the control with aria-label. */
  children?: ReactNode;
};

export type CheckboxProps = TickProps<Ticked>;
export type SwitchProps = TickProps<boolean>;

function Tick({
  kind,
  checked,
  defaultChecked,
  onCheckedChange,
  onChange,
  children,
  className,
  ...rest
}: TickProps<Ticked> & { kind: "checkbox" | "switch" }) {
  const around = useContext(FieldContext);
  const box = useRef<HTMLInputElement>(null);
  const [presses, countPress] = useReducer((count: number) => count + 1, 0);

  // A label of its own names it, so the field's label must not.
  const field = children
    ? { ...around, id: undefined, labelId: undefined }
    : around;

  // Only a script can set the third state, and a press clears it. Counting the
  // presses renders again after an owner who keeps it.
  const start = presses ? undefined : defaultChecked;
  const isMixed = (checked ?? start) === "indeterminate";
  useEffect(() => {
    box.current!.indeterminate = isMixed;
  });

  function change(event: ChangeEvent<HTMLInputElement>) {
    countPress();
    onChange?.(event);
    onCheckedChange?.(event.target.checked);
  }

  const control = (
    <input
      {...rest}
      {...controlAttributes(rest, field)}
      {...(checked === undefined
        ? { defaultChecked: defaultChecked === true }
        : { checked: checked === true })}
      className={children ? undefined : className}
      type="checkbox"
      role={kind === "switch" ? "switch" : undefined}
      data-slot={kind}
      onChange={change}
      ref={box}
    />
  );
  if (!children) return control;
  return (
    <label className={className}>
      {control}
      {children}
    </label>
  );
}

export function Checkbox(props: CheckboxProps) {
  return <Tick {...props} kind="checkbox" />;
}

/** A checkbox that reads as on or off, labelled the same way. */
export function Switch(props: SwitchProps) {
  return <Tick {...props} kind="switch" />;
}
