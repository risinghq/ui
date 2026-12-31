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
  type ControlProps,
  type FieldState,
  type ValidityKey,
} from "@risinghq/ui/field";
import { fitText, holdText, showText, type Text } from "@risinghq/ui/held";
import type { JSX } from "@solidjs/web";
import {
  Show,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  useContext,
  children,
} from "solid-js";

export type { ValidityKey } from "@risinghq/ui/field";

export type FrameProps = {
  label?: JSX.Element;
  description?: JSX.Element;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: JSX.Element;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, JSX.Element>>;
  name?: string;
  disabled?: boolean;
  class?: string;
};

/** Frame keys a control-specific field must not pass to its control. */
export const FRAME_KEYS = [
  "label",
  "description",
  "error",
  "messages",
  "name",
  "disabled",
  "class",
] as const;

/** What a control reads from the field around it, if there is one. */
export const FieldContext = createContext<() => FieldState>(() => NO_FIELD);

export type FormFieldProps = FrameProps & {
  /** The id of the control, when it needs one you know. */
  id?: string;
  children?: JSX.Element;
};

function Frame(props: FormFieldProps & { isGroup: boolean }) {
  const base = createUniqueId();
  const [frame, setFrame] = createSignal<HTMLElement>();
  const [refused, setRefused] = createSignal<ValidityKey>();

  const label = children(() => props.label);
  const description = children(() => props.description);
  const error = children(() => props.error);
  const message = () => {
    const reason = refused();
    return reason && props.messages?.[reason];
  };
  const field = (): FieldState => ({
    id: props.id ?? `${base}-control`,
    labelId: label() ? `${base}-label` : undefined,
    describedBy: describedBy(base, {
      description: description(),
      error: error(),
      message: message(),
    }),
    name: props.name,
    isDisabled: Boolean(props.disabled),
    isInvalid: Boolean(error() || message()),
  });
  const state = () => controlState(field().isDisabled, field().isInvalid);

  createEffect(frame, (el) =>
    el
      ? watchField(el, {
          reasons: () => Object.keys(props.messages ?? {}),
          onRefuse: (reason) => setRefused(reason),
        })
      : undefined,
  );

  return (
    <FieldContext value={field}>
      <div data-slot="field" class={props.class} {...state()} ref={setFrame}>
        <Show when={label()}>
          <Show
            when={props.isGroup}
            fallback={
              <label
                data-slot="field-label"
                id={`${base}-label`}
                for={field().id}
                {...state()}
              >
                {label()}
              </label>
            }
          >
            <span data-slot="field-label" id={`${base}-label`} {...state()}>
              {label()}
            </span>
          </Show>
        </Show>
        {props.children}
        <Show when={description()}>
          <p
            data-slot="field-description"
            id={`${base}-description`}
            {...state()}
          >
            {description()}
          </p>
        </Show>
        <Show when={error()}>
          <div data-slot="field-error" id={`${base}-error`} {...state()}>
            {error()}
          </div>
        </Show>
        <Show when={message()}>
          <div data-slot="field-error" id={`${base}-message`} {...state()}>
            {message()}
          </div>
        </Show>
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

export type InputProps = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "disabled" | "ref"
> &
  TextValue & { disabled?: boolean; ref?: (el: HTMLInputElement) => void };

/** A native input that takes its label and errors from the field around it. */
export function Input(props: InputProps) {
  const rest = omit(props, "value", "defaultValue", "onValueChange", "ref");
  const field = useContext(FieldContext);
  const [input, setInput] = createSignal<HTMLInputElement>();

  createEffect(input, (el) =>
    el
      ? holdText(el, {
          held: () => props.value,
          report: (value) => props.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: input(), held: props.value }),
    ({ el, held }) => {
      if (el) showText(el, held);
    },
  );

  // The attribute draws the first value, and a form's reset returns to it.
  return (
    <input
      data-slot="input"
      {...rest}
      {...controlAttributes(rest as ControlProps, field())}
      defaultValue={props.value ?? props.defaultValue ?? undefined}
      ref={[setInput, (el) => props.ref?.(el)]}
    />
  );
}

export type TextareaProps = Omit<
  JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "defaultValue" | "disabled" | "ref" | "rows" | "style"
> &
  TextValue & {
    /** The lines it starts with. It grows from there. */
    rows?: number;
    disabled?: boolean;
    style?: JSX.CSSProperties;
    ref?: (el: HTMLTextAreaElement) => void;
  };

/** A textarea that grows with its text, from `rows` lines up. */
export function Textarea(props: TextareaProps) {
  const rest = omit(
    props,
    "value",
    "defaultValue",
    "onValueChange",
    "ref",
    "style",
  );
  const field = useContext(FieldContext);
  const [area, setArea] = createSignal<HTMLTextAreaElement>();

  createEffect(area, (el) =>
    el
      ? holdText(el, {
          held: () => props.value,
          report(value) {
            fitText(el);
            props.onValueChange?.(value);
          },
        })
      : undefined,
  );
  createEffect(
    () => ({ el: area(), held: props.value }),
    ({ el, held }) => {
      if (!el) return;
      showText(el, held);
      fitText(el);
    },
  );

  return (
    <textarea
      data-slot="textarea"
      {...rest}
      {...controlAttributes(rest as ControlProps, field())}
      data-grow=""
      style={{ ...props.style, "--rows": props.rows }}
      defaultValue={props.value ?? props.defaultValue ?? undefined}
      ref={[setArea, (el) => props.ref?.(el)]}
    />
  );
}

export type InputGroupProps = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "onMouseDown"
>;

/** A field box that holds an input with text, icons or buttons beside it. */
export function InputGroup(props: InputGroupProps) {
  return <div {...props} data-slot="input-group" onMouseDown={focusInput} />;
}

type Framed<P> = FrameProps & { id?: string } & Omit<
    P,
    "id" | "name" | "disabled" | "class"
  >;

export type TextFieldProps = Framed<InputProps>;

export function TextField(props: TextFieldProps) {
  const rest = omit(props, ...FRAME_KEYS);
  return (
    <FormField {...props}>
      <Input {...rest} />
    </FormField>
  );
}

export type TextareaFieldProps = Framed<TextareaProps>;

/** A textarea that grows with its text. */
export function TextareaField(props: TextareaFieldProps) {
  const rest = omit(props, ...FRAME_KEYS);
  return (
    <FormField {...props}>
      <Textarea {...rest} />
    </FormField>
  );
}
