// Labelled form fields on the browser's own controls and validation, painted by
// the theme's sheets. FormField frames any control; TextField and
// TextareaField frame the native ones.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import {
  NO_FIELD,
  controlAttributes,
  controlState,
  describedBy,
  focusInput,
  watchField,
  type FieldState,
  type ValidityKey,
} from "@risinghq/ui/field";
import { fitText, type Text } from "@risinghq/ui/held";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useReducer,
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { replace } from "./own.ts";

export type { ValidityKey } from "@risinghq/ui/field";

export type FrameProps = {
  label?: ReactNode;
  description?: ReactNode;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: ReactNode;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, ReactNode>>;
  name?: string;
  disabled?: boolean;
  className?: string;
};

/** What a control reads from the field around it, if there is one. */
export const FieldContext = createContext<FieldState>(NO_FIELD);

export type FormFieldProps = FrameProps & {
  /** The id of the control, when it needs one you know. */
  id?: string;
  children?: ReactNode;
};

function Frame({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  id,
  children,
  isGroup,
}: FormFieldProps & { isGroup: boolean }) {
  const base = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [refused, setRefused] = useReducer(
    replace<ValidityKey | undefined>,
    undefined,
  );

  const message = refused && messages?.[refused];
  const controlId = id ?? `${base}-control`;
  const labelId = label ? `${base}-label` : undefined;
  const described = describedBy(base, { description, error, message });
  const isDisabled = Boolean(disabled);
  const isInvalid = Boolean(error || message);
  const field = useMemo<FieldState>(
    () => ({
      id: controlId,
      labelId,
      describedBy: described,
      name,
      isDisabled,
      isInvalid,
    }),
    [controlId, labelId, described, name, isDisabled, isInvalid],
  );
  const state = controlState(field.isDisabled, field.isInvalid);

  const reasons = useEffectEvent(() => Object.keys(messages ?? {}));
  useEffect(
    () =>
      watchField(frame.current!, {
        reasons,
        onRefuse: setRefused,
      }),
    [],
  );

  const naming = { "data-slot": "field-label", id: `${base}-label`, ...state };
  return (
    <FieldContext value={field}>
      <div data-slot="field" className={className} {...state} ref={frame}>
        {label && isGroup ? <span {...naming}>{label}</span> : null}
        {label && !isGroup ? (
          <label {...naming} htmlFor={field.id}>
            {label}
          </label>
        ) : null}
        {children}
        {description ? (
          <p
            data-slot="field-description"
            id={`${base}-description`}
            {...state}
          >
            {description}
          </p>
        ) : null}
        {error ? (
          <div data-slot="field-error" id={`${base}-error`} {...state}>
            {error}
          </div>
        ) : null}
        {message ? (
          <div data-slot="field-error" id={`${base}-message`} {...state}>
            {message}
          </div>
        ) : null}
      </div>
    </FieldContext>
  );
}

/** A label, a control, a description and its errors, tied together. */
export function FormField(props: FormFieldProps) {
  return <Frame {...props} isGroup={false} />;
}

/** A field whose control is a group, which a label cannot point at. */
export function GroupField(props: FormFieldProps) {
  return <Frame {...props} isGroup={true} />;
}

type TextValue = {
  value?: Text;
  defaultValue?: Text;
  onValueChange?: (value: string) => void;
};

/** React takes one of the two, and no null. */
const textValue = (value?: Text, defaultValue?: Text) =>
  value === undefined
    ? { defaultValue: defaultValue ?? undefined }
    : { value: value ?? "" };

export type InputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue"
> &
  TextValue;

/** A native input that takes its label and errors from the field around it. */
export function Input({
  value,
  defaultValue,
  onValueChange,
  onChange,
  ...rest
}: InputProps) {
  const field = useContext(FieldContext);

  function change(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    onValueChange?.(event.target.value);
  }

  return (
    <input
      data-slot="input"
      {...rest}
      {...controlAttributes(rest, field)}
      {...textValue(value, defaultValue)}
      onChange={change}
    />
  );
}

export type TextareaProps = Omit<
  ComponentProps<"textarea">,
  "value" | "defaultValue" | "ref"
> &
  TextValue & { ref?: (el: HTMLTextAreaElement | null) => void };

/** A textarea that grows with its text, from `rows` lines up. */
export function Textarea({
  value,
  defaultValue,
  onValueChange,
  onChange,
  style,
  ref,
  ...rest
}: TextareaProps) {
  const field = useContext(FieldContext);
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => fitText(area.current!));

  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    fitText(event.target);
    onChange?.(event);
    onValueChange?.(event.target.value);
  }

  return (
    <textarea
      data-slot="textarea"
      {...rest}
      {...controlAttributes(rest, field)}
      {...textValue(value, defaultValue)}
      data-grow=""
      style={{ ...style, "--rows": rest.rows } as CSSProperties}
      onChange={change}
      ref={(el) => {
        area.current = el;
        ref?.(el);
      }}
    />
  );
}

export type InputGroupProps = Omit<ComponentProps<"div">, "onMouseDown">;

/** A field box that holds an input with text, icons or buttons beside it. */
export function InputGroup(props: InputGroupProps) {
  return (
    <div
      {...props}
      data-slot="input-group"
      onMouseDown={(event) =>
        focusInput(event.nativeEvent, event.currentTarget)
      }
    />
  );
}

type Framed<P> = FrameProps & Omit<P, "name" | "disabled" | "className">;

export type TextFieldProps = Framed<InputProps>;

export function TextField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...input
}: TextFieldProps) {
  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
      id={input.id}
    >
      <Input {...input} />
    </FormField>
  );
}

export type TextareaFieldProps = Framed<TextareaProps>;

/** A textarea that grows with its text. */
export function TextareaField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  ...textarea
}: TextareaFieldProps) {
  return (
    <FormField
      {...{ label, description, error, messages, name, disabled, className }}
      id={textarea.id}
    >
      <Textarea {...textarea} />
    </FormField>
  );
}
