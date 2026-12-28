import { announce } from "@risinghq/ui/announce";
import {
  inject,
  onMounted,
  shallowRef,
  watch,
  type ComputedRef,
  type InjectionKey,
  type ShallowRef,
} from "vue";

/** What the browser can find wrong with a value. */
export type ValidityKey = Exclude<keyof ValidityState, "valid">;

export type FieldState = {
  id: string;
  labelId?: string;
  describedBy?: string;
  name?: string;
  isDisabled: boolean;
  isInvalid: boolean;
};

export const FIELD: InjectionKey<ComputedRef<FieldState>> = Symbol("field");

export const useField = () => inject(FIELD, undefined);

type NativeControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isRefused = (element: Element) =>
  "validity" in element &&
  (element as NativeControl).willValidate &&
  !(element as NativeControl).validity.valid;

const firstRefused = (form: HTMLFormElement | null) =>
  [...(form?.elements ?? [])].find(isRefused);

/** Shows the message for what the browser refused in place of its bubble, and
 * takes it away as soon as the value is right. */
export function useValidity(
  messages: () => Partial<Record<ValidityKey, string>> | undefined,
) {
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

  return { refused, onInvalid, recheck };
}

/** Says an error that arrives while the field is on the page. */
export function useSpokenError(
  element: Readonly<ShallowRef<HTMLElement | null>>,
  error: () => unknown,
) {
  let last = "";
  const text = () => element.value?.textContent.trim() ?? "";

  function speak() {
    const now = text();
    if (now && now !== last) announce(now);
    last = now;
  }

  onMounted(() => {
    last = text();
  });
  watch(error, speak, { flush: "post" });
}
