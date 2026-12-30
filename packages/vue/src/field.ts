// Labelled form fields on the browser's own controls and validation, painted by
// the theme's sheets. FormField frames any control; TextField and
// TextareaField frame the native ones.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import {
  controlAttributes,
  controlState,
  describedBy,
  focusInput,
  NO_FIELD,
  watchField,
  type ControlProps,
  type FieldState,
  type ValidityKey,
} from "@risinghq/ui/field";
import {
  computed,
  h,
  mergeProps,
  nextTick,
  onMounted,
  onUnmounted,
  onUpdated,
  shallowRef,
  useId,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";
import { createContext, provideContext, useContext } from "./part.ts";
import { splitValue, VALUE_PROPS, type ValueProps } from "./state.ts";

export type FrameProps = {
  label?: Child;
  description?: Child;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: Child;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, Child>>;
  name?: string;
  disabled?: boolean;
  class?: unknown;
};

/** The props that are the frame's, for a control to leave out. */
export const FRAME_KEYS = [
  "label",
  "description",
  "error",
  "messages",
  "name",
  "disabled",
  "class",
] as const;

/** The frame's own props, split from the control's. */
export function splitFrame<P extends FrameProps>(props: P) {
  const { label, description, error, messages, name, disabled, ...control } =
    props;
  const own = {
    label,
    description,
    error,
    messages,
    name,
    disabled,
    class: props.class,
  };
  delete (control as { class?: unknown }).class;
  return { frame: own, control };
}

/** What a control reads from the field around it, if there is one. */
export const FieldContext = createContext<() => FieldState>(() => NO_FIELD);

/** Gives a control its name, state and descriptions from the field around it,
 * if there is one. */
export function useControl() {
  const field = useContext(FieldContext);
  return (own: ControlProps) => controlAttributes(own, field());
}

export type { ValidityKey };

export type FormFieldProps = FrameProps & {
  /** The id of the control, when it needs one you know. */
  id?: string;
};

/* @__NO_SIDE_EFFECTS__ */
const framed = (componentName: string, labelTag: "label" | "span") =>
  stateful<FormFieldProps>(
    componentName,
    (props, { slots }) => {
      const base = useId();
      const frame = shallowRef<HTMLElement>();
      const refused = shallowRef<ValidityKey>();

      let stop = () => {};
      onMounted(() => {
        stop = watchField(frame.value!, {
          reasons: () => Object.keys(props().messages ?? {}),
          onRefuse: (reason) => (refused.value = reason),
        });
      });
      onUnmounted(() => stop());

      const field = computed<FieldState>(() => {
        const { id, label, description, error, name, disabled } = props();
        const lines = { description, error, message: refused.value };
        return {
          id: id ?? `${base}-control`,
          labelId: label ? `${base}-label` : undefined,
          describedBy: describedBy(base, lines),
          name,
          isDisabled: Boolean(disabled),
          isInvalid: Boolean(error || refused.value),
        };
      });
      provideContext(FieldContext, () => field.value);

      return () => {
        const {
          label,
          description,
          error,
          messages,
          class: className,
        } = props();
        const { id, isDisabled, isInvalid } = field.value;
        const state = controlState(isDisabled, isInvalid);
        const message = refused.value && messages?.[refused.value];

        const line = (part: string, slot: string, content: Child) =>
          content
            ? h(
                part === "description" ? "p" : "div",
                {
                  key: part,
                  "data-slot": slot,
                  id: `${base}-${part}`,
                  ...state,
                },
                [content],
              )
            : null;

        return h(
          "div",
          {
            "data-slot": "field",
            class: className,
            ...state,
            ref: frame,
          },
          [
            label
              ? h(
                  labelTag,
                  {
                    "data-slot": "field-label",
                    id: `${base}-label`,
                    for: labelTag === "label" ? id : undefined,
                    ...state,
                  },
                  [label],
                )
              : null,
            slots.default?.(),
            line("description", "field-description", description),
            line("error", "field-error", error),
            line("message", "field-error", message),
          ],
        );
      };
    },
    ["disabled"],
    ["id", "label", "description", "error", "messages", "name"],
  );

/** A label, a control, a description and its errors, tied together. */
export const FormField = framed("FormField", "label");

/** A field whose control is a group, which a label cannot point at. */
export const GroupField = framed("GroupField", "span");

type Text = string | number | null;

type TextValue = Omit<
  ValueProps<Text>,
  "onValueChange" | "onUpdate:value" | "onUpdate:modelValue"
> & {
  onValueChange?: (value: string) => void;
  "onUpdate:value"?: (value: string) => void;
  "onUpdate:modelValue"?: (value: string) => void;
};

type TextElement = HTMLInputElement | HTMLTextAreaElement;

/** A number reads "1.0" and "1" as one value, which leaves "1.0" as typed. */
const shows = (el: TextElement, value: Text) =>
  typeof value === "number"
    ? Number(el.value) === value
    : el.value === (value ?? "");

/** Reports what is typed. A caller who holds the value decides whether it
 * stays. */
function useText(props: () => TextValue) {
  const read = () => splitValue(props() as ValueProps<Text>);

  async function onInput(event: Event) {
    const el = event.target as TextElement;
    read().report(el.value);
    // The letter an input method is still building belongs to it.
    if ((event as InputEvent).isComposing) return;

    await nextTick();
    const { given } = read();
    if (given !== undefined && !shows(el, given)) el.value = `${given ?? ""}`;
  }

  return { read, onInput };
}

export type InputProps = Omit<
  InputHTMLAttributes,
  "value" | "disabled" | "onInput"
> &
  TextValue & {
    disabled?: boolean;
    onInput?: (event: InputEvent) => void;
    [data: `data-${string}`]: unknown;
  };

/** A native input that takes its label and errors from the field around it. */
export const Input = stateful<InputProps>(
  "Input",
  (props) => {
    const control = useControl();
    const { read, onInput } = useText(props);

    return () => {
      const { given, initial, rest } = read();
      // `^value` writes the attribute, the value a form's reset returns to.
      const value =
        given === undefined ? { "^value": initial } : { value: given ?? "" };
      return h(
        "input",
        mergeProps(
          { "data-slot": "input", ...rest },
          { ...control(rest), ...value, onInput },
        ),
      );
    };
  },
  ["disabled", "required", "readonly"],
  VALUE_PROPS,
);

export type TextareaProps = Omit<
  TextareaHTMLAttributes,
  "value" | "disabled" | "onInput"
> &
  TextValue & { disabled?: boolean; onInput?: (event: InputEvent) => void };

/** Fits the box to its text, for a browser with no `field-sizing`. */
function fit(el: HTMLElement) {
  if (CSS.supports("field-sizing", "content")) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}

/** A textarea that grows with its text, from `rows` lines up. */
export const Textarea = stateful<TextareaProps>(
  "Textarea",
  (props) => {
    const control = useControl();
    const { read, onInput } = useText(props);
    const element = shallowRef<HTMLElement>();
    const fitText = () => element.value && fit(element.value);

    onMounted(fitText);
    onUpdated(fitText);

    async function grow(event: Event) {
      await onInput(event);
      fitText();
    }

    return () => {
      const { given, initial, rest } = read();
      const { rows, ...attributes } = rest as TextareaProps;
      return h(
        "textarea",
        mergeProps({ "data-slot": "textarea", ...attributes } as never, {
          ...control(attributes),
          ...(given === undefined ? {} : { value: given ?? "" }),
          rows,
          "data-grow": "",
          style: rows ? { "--rows": rows } : undefined,
          onInput: grow,
          ref: element,
        }),
        given === undefined ? `${initial ?? ""}` : undefined,
      );
    };
  },
  ["disabled", "required", "readonly"],
  VALUE_PROPS,
);

export type InputGroupProps = Attrs;

/** A field box that holds an input with text, icons or buttons beside it. */
export const InputGroup = component<InputGroupProps>((props, { slots }) =>
  h(
    "div",
    mergeProps(props as never, {
      "data-slot": "input-group",
      onMousedown: focusInput,
    }),
    slots.default?.(),
  ),
);

type Framed<P> = FrameProps & Omit<P, "name" | "disabled" | "class">;

export type TextFieldProps = Framed<InputProps>;

export const TextField = component<TextFieldProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(FormField, { ...frame, id: props.id }, () =>
      h(Input, control as never),
    );
  },
  ["disabled"],
);

export type TextareaFieldProps = Framed<TextareaProps>;

/** A textarea that grows with its text. */
export const TextareaField = component<TextareaFieldProps>(
  (props) => {
    const { frame, control } = splitFrame(props);
    return h(FormField, { ...frame, id: props.id }, () =>
      h(Textarea, control as never),
    );
  },
  ["disabled"],
);
