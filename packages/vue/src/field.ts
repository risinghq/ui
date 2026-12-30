// Labelled form fields on the browser's own controls and validation, painted by
// the theme's sheets. FormField frames any control; TextField and
// TextareaField frame the native ones.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import { announce } from "@risinghq/ui/announce";
import {
  computed,
  h,
  inject,
  mergeProps,
  nextTick,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useId,
  type ComputedRef,
  type InjectionKey,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "vue";

import { component, stateful, type Attrs, type Child } from "./component.ts";
import { splitValue, VALUE_PROPS, type ValueProps } from "./state.ts";

/** What the browser can find wrong with a value. */
export type ValidityKey = Exclude<keyof ValidityState, "valid">;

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

type FieldState = {
  id: string;
  labelId?: string;
  describedBy?: string;
  name?: string;
  isDisabled: boolean;
  isInvalid: boolean;
};

const FIELD: InjectionKey<ComputedRef<FieldState>> = Symbol("field");

export type ControlProps = {
  id?: string;
  name?: string;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
};

/** What the stylesheet reads on a control and on its frame. */
export const controlState = (isDisabled: boolean, isInvalid: boolean) => ({
  "data-disabled": isDisabled ? "" : undefined,
  "data-invalid": isInvalid ? "" : undefined,
});

/**
 * Gives a control its name, state and descriptions from the field around it,
 * if there is one. What the control sets itself comes first.
 */
export function useControl() {
  const field = inject(FIELD, undefined);

  return (own: ControlProps) => {
    const around = field?.value;
    const isDisabled = Boolean(own.disabled || around?.isDisabled);
    const isOwnInvalid = `${own["aria-invalid"] ?? false}` !== "false";
    const isInvalid = isOwnInvalid || Boolean(around?.isInvalid);
    const describedBy = [own["aria-describedby"], around?.describedBy];
    return {
      id: own.id ?? around?.id,
      name: own.name ?? around?.name,
      disabled: isDisabled || undefined,
      "aria-labelledby":
        own["aria-labelledby"] ??
        (own["aria-label"] ? undefined : around?.labelId),
      "aria-describedby": describedBy.filter(Boolean).join(" ") || undefined,
      "aria-invalid": isInvalid ? ("true" as const) : undefined,
      ...controlState(isDisabled, isInvalid),
    };
  };
}

type NativeControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isRefused = (element: Element) =>
  "validity" in element &&
  (element as NativeControl).willValidate &&
  !(element as NativeControl).validity.valid;

const firstRefused = (form: HTMLFormElement | null) =>
  [...(form?.elements ?? [])].find(isRefused);

/** Shows the message for what the browser refused in place of its bubble, and
 * takes it away as soon as the value is right. */
function useValidity(messages: () => FrameProps["messages"]) {
  const refused = shallowRef<ValidityKey>();

  const reasonFor = ({ validity }: NativeControl) =>
    (Object.keys(messages() ?? {}) as ValidityKey[]).find(
      (key) => validity[key],
    );

  function onInvalid(event: Event) {
    const control = event.target as NativeControl;
    const reason = reasonFor(control);
    if (!reason) return;

    event.preventDefault();
    refused.value = reason;
    if (firstRefused(control.form) === control) control.focus();
  }

  function recheck(event: Event) {
    if (refused.value) refused.value = reasonFor(event.target as NativeControl);
  }

  return {
    refused,
    listeners: {
      onInvalidCapture: onInvalid,
      onInput: recheck,
      onChange: recheck,
    },
  };
}

/** Says an error that arrives while the field is on the page. */
function useSpokenError() {
  const element = shallowRef<HTMLElement>();
  const text = () => element.value?.textContent ?? "";
  let last = "";

  onMounted(() => {
    last = text();
  });
  onUpdated(() => {
    const now = text();
    if (now && now !== last) announce(now);
    last = now;
  });

  return element;
}

type FieldProps = FrameProps & {
  /** The id of the control, when it needs one you know. */
  id?: string;
};

/* @__NO_SIDE_EFFECTS__ */
const framed = (componentName: string, labelTag: "label" | "span") =>
  stateful<FieldProps & Omit<Attrs, "class">>(
    componentName,
    (props, { slots }) => {
      const base = useId();
      const { refused, listeners } = useValidity(() => props().messages);
      const errorElement = useSpokenError();

      const field = computed<FieldState>(() => {
        const { id, label, description, error, name, disabled } = props();
        const lines = { description, error, message: refused.value };
        const shown = Object.entries(lines).filter(([, content]) => content);
        return {
          id: id ?? `${base}-control`,
          labelId: label ? `${base}-label` : undefined,
          describedBy:
            shown.map(([part]) => `${base}-${part}`).join(" ") || undefined,
          name,
          isDisabled: Boolean(disabled),
          isInvalid: Boolean(error || refused.value),
        };
      });
      provide(FIELD, field);

      return () => {
        const {
          id: _id,
          label,
          description,
          error,
          messages,
          name: _name,
          disabled: _disabled,
          ...rest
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
                  ref: part === "error" ? errorElement : undefined,
                  ...state,
                },
                [content],
              )
            : null;

        return h(
          "div",
          mergeProps(rest as never, {
            "data-slot": "field",
            ...state,
            ...listeners,
          }),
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

const PRESSABLE = "input, textarea, select, button, a, label, [tabindex]";

/** A press on the text or icon beside an input goes to the input. */
function focusInput(event: MouseEvent) {
  if ((event.target as Element).closest(PRESSABLE)) return;
  event.preventDefault();
  (event.currentTarget as Element)
    .querySelector<HTMLElement>("input, textarea")
    ?.focus();
}

/** A field box that holds an input with text, icons or buttons beside it. */
export const InputGroup = component<Attrs>((props, { slots }) =>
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
