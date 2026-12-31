// What a labelled field does on the browser's own validation, for any
// framework's markup: the attributes a control takes from the field around it,
// and the errors the field shows and says.
//
// The markup is the theme's field: [data-slot="field"] around the control and
// its lines, of which the caller's own error has an id that ends in "-error".

import { announce } from "./announce.ts";

/** What the browser can find wrong with a value. */
export type ValidityKey = Exclude<keyof ValidityState, "valid">;

/** What a field gives the control inside it. */
export type FieldState = {
  id?: string;
  labelId?: string;
  describedBy?: string;
  name?: string;
  isDisabled: boolean;
  isInvalid: boolean;
};

export const NO_FIELD: FieldState = { isDisabled: false, isInvalid: false };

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

/** The ids of the lines a field shows, for its control's description. */
export const describedBy = (base: string, lines: Record<string, unknown>) =>
  Object.keys(lines)
    .filter((part) => lines[part])
    .map((part) => `${base}-${part}`)
    .join(" ") || undefined;

/** A control's attributes. What it sets itself comes before the field's. */
export function controlAttributes(own: ControlProps, field: FieldState) {
  const isDisabled = (own.disabled ?? false) || field.isDisabled;
  const isOwnInvalid = `${own["aria-invalid"] ?? false}` !== "false";
  const isInvalid = isOwnInvalid || field.isInvalid;
  const descriptions = [own["aria-describedby"], field.describedBy];
  return {
    id: own.id ?? field.id,
    name: own.name ?? field.name,
    disabled: isDisabled || undefined,
    "aria-labelledby":
      own["aria-labelledby"] ?? (own["aria-label"] ? undefined : field.labelId),
    "aria-describedby": descriptions.filter(Boolean).join(" ") || undefined,
    "aria-invalid": isInvalid ? ("true" as const) : undefined,
    ...controlState(isDisabled, isInvalid),
  };
}

type NativeControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const isRefused = (element: Element) =>
  "validity" in element &&
  (element as NativeControl).willValidate &&
  !(element as NativeControl).validity.valid;

const firstRefused = (form: HTMLFormElement | null) =>
  [...(form?.elements ?? [])].find(isRefused);

const OWN_ERROR = ':scope > [data-slot="field-error"][id$="-error"]';

export type FieldOptions = {
  /** What the field has a message for. */
  reasons: () => string[];
  /** The browser refused the value, or takes it again. */
  onRefuse: (reason: ValidityKey | undefined) => void;
};

/**
 * Has the field show its message in place of the browser's bubble, until the
 * value is right, and says an error that arrives while the field is on the
 * page. Returns the teardown.
 */
export function watchField(
  frame: HTMLElement,
  { reasons, onRefuse }: FieldOptions,
): () => void {
  const events = new AbortController();
  const { signal } = events;
  let refused: ValidityKey | undefined;

  function update(reason: ValidityKey | undefined) {
    if (reason === refused) return;
    refused = reason;
    onRefuse(reason);
  }

  const reasonFor = ({ validity }: NativeControl) =>
    (reasons() as ValidityKey[]).find((key) => validity[key]);

  function onInvalid(event: Event) {
    const control = event.target as NativeControl;
    const reason = reasonFor(control);
    if (!reason) return;

    event.preventDefault();
    update(reason);
    if (firstRefused(control.form) === control) control.focus();
  }

  function recheck(event: Event) {
    if (refused) update(reasonFor(event.target as NativeControl));
  }

  // The browser's "invalid" does not bubble.
  frame.addEventListener("invalid", onInvalid, { capture: true, signal });
  frame.addEventListener("input", recheck, { signal });
  frame.addEventListener("change", recheck, { signal });

  const errorText = () => frame.querySelector(OWN_ERROR)?.textContent ?? "";
  let last = errorText();
  const lines = new MutationObserver(() => {
    const now = errorText();
    if (now && now !== last) announce(now);
    last = now;
  });
  lines.observe(frame, { childList: true, characterData: true, subtree: true });

  return () => {
    events.abort();
    lines.disconnect();
  };
}

const PRESSABLE = "input, textarea, select, button, a, label, [tabindex]";

/** Sends a press on the text or icon beside an input to the input. */
export function focusInput(
  event: MouseEvent,
  group = event.currentTarget as Element,
) {
  if ((event.target as Element).closest(PRESSABLE)) return;
  event.preventDefault();
  group.querySelector<HTMLElement>("input, textarea")?.focus();
}
