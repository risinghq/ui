// State a component holds until its caller does.

import { computed, shallowRef, type ComputedRef } from "vue";

/**
 * `given()` is the caller's value, or undefined when the caller holds none.
 * `change` keeps the new value here and reports it; a caller who holds the
 * value decides whether it lands. Declare the prop on the component, so a new
 * one is seen.
 */
export function useHeld<T>(
  given: () => T | undefined,
  initial: T,
  report: (next: T) => void,
): { value: ComputedRef<T>; change: (next: T) => void } {
  const own = shallowRef(initial);
  const value = computed(() => {
    const held = given();
    return held === undefined ? own.value : held;
  });

  function change(next: T) {
    if (Object.is(next, value.value)) return;
    own.value = next;
    report(next);
  }

  return { value, change };
}

export type ValueProps<T> = {
  /** Undefined leaves the value to the component. */
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** What `v-model` gives and listens with. */
  modelValue?: T;
  "onUpdate:modelValue"?: (value: T) => void;
  /** What `v-model:value` listens with. */
  "onUpdate:value"?: (value: T) => void;
};

/** The props of `ValueProps` a component has to declare. */
export const VALUE_PROPS = ["value", "modelValue"] as const;

/** The value in `props`, and the props left for the element. */
export function splitValue<T, P extends ValueProps<T>>(
  props: P & ValueProps<T>,
) {
  const {
    value,
    modelValue,
    defaultValue,
    onValueChange,
    "onUpdate:modelValue": onModel,
    "onUpdate:value": onValue,
    ...rest
  } = props;

  function report(next: T) {
    onValueChange?.(next);
    onModel?.(next);
    onValue?.(next);
  }

  const given = value === undefined ? modelValue : value;
  return { given, initial: defaultValue, report, rest };
}

export function useValue<T>(props: () => ValueProps<T>, initial: T) {
  const read = () => splitValue<T, ValueProps<T>>(props());
  return useHeld(
    () => read().given,
    read().initial ?? initial,
    (next) => read().report(next),
  );
}

export type OpenProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What `v-model:open` listens with. */
  "onUpdate:open"?: (open: boolean) => void;
};

/** The booleans of `OpenProps`, for a component to declare. */
export const OPEN_BOOLEANS = ["open", "defaultOpen"] as const;

export const useOpen = (props: () => OpenProps) =>
  useHeld(
    () => props().open,
    props().defaultOpen ?? false,
    (next) => {
      const { onOpenChange, "onUpdate:open": onUpdate } = props();
      onOpenChange?.(next);
      onUpdate?.(next);
    },
  );

/** What the stylesheet reads on a trigger. */
export const openState = (isOpen: boolean) => ({
  "data-open": isOpen ? "" : undefined,
  "data-closed": isOpen ? undefined : "",
});

/** `props` without what `useOpen` reads, for the element. */
export function withoutOpen<P extends OpenProps>(props: P) {
  const {
    open: _open,
    defaultOpen: _default,
    onOpenChange: _change,
    "onUpdate:open": _update,
    ...rest
  } = props;
  return rest;
}
