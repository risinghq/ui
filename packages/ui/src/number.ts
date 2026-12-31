// A number typed as text: how it is read and written in a format, where it
// lands on its scale, and what the keys, the steppers and a drag on the label
// do to it.
//
// The markup is the theme's number field: the input holds the text, its
// steppers carry data-step="-1" and data-step="1", and data-scrub on the input
// lets its label be dragged.

import { readNumber } from "./range.ts";

export type NumberRules = {
  min?: number;
  max?: number;
  /** One step. Defaults to 1, or to 1% in a percent format. */
  step?: number;
  /** How the value reads, such as `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
};

const LARGE_STEP = 10;

const isPercent = (format?: Intl.NumberFormatOptions) =>
  format?.style === "percent";

const stepOf = ({ step, format }: NumberRules) =>
  step ?? (isPercent(format) ? 0.01 : 1);

/** Drops what binary fractions add, such as in 0.1 + 0.2. */
const exact = (value: number) => Number(value.toFixed(10));

const clamp = (value: number, { min = -Infinity, max = Infinity }) =>
  Math.min(Math.max(value, min), max);

export const writeNumber = (
  value: number | null,
  format?: Intl.NumberFormatOptions,
) => (value === null ? "" : readNumber(value, format));

/** The number in `text`, null when it is empty, undefined when it has none. */
export function parseNumber(
  text: string,
  format?: Intl.NumberFormatOptions,
): number | null | undefined {
  if (!text.trim()) return null;

  // The words of the format go first: a currency such as "Bs." has a point.
  const words = new Intl.NumberFormat("en-US", format)
    .formatToParts(0)
    .filter(({ type }) => type === "currency" || type === "unit");
  const plain = words
    .reduce((rest, { value }) => rest.replace(value, ""), text)
    .replace("−", "-")
    .replaceAll(/[^\d.-]/g, "");

  const number = Number.parseFloat(plain);
  if (Number.isNaN(number)) return undefined;
  return exact(isPercent(format) ? number / 100 : number);
}

/** How many decimals a typed number keeps: those its format shows, or without
 * a format those of its step. */
function decimalsOf({ step = 1, format }: NumberRules): number {
  if (!format) return `${step}`.split(".")[1]?.length ?? 0;
  const { maximumFractionDigits = 0 } = new Intl.NumberFormat(
    "en-US",
    format,
  ).resolvedOptions();
  return maximumFractionDigits + (isPercent(format) ? 2 : 0);
}

/** A typed number, in its range. It may stand between two steps: moving what a
 * person wrote to the nearest one would change it behind their back. */
export const settleNumber = (value: number, rules: NumberRules): number =>
  clamp(Number(value.toFixed(decimalsOf(rules))), rules);

/** The value `count` steps on. A value between two steps goes to the next. */
export function stepNumber(
  value: number | null,
  count: number,
  rules: NumberRules,
): number {
  const { min = 0 } = rules;
  if (value === null) return clamp(min, rules);

  const step = stepOf(rules);
  const place = (value - min) / step;
  const from = count > 0 ? Math.floor(place + 1e-9) : Math.ceil(place - 1e-9);
  return clamp(exact(min + (from + count) * step), rules);
}

export const isAtEnd = (value: number | null, end: number | undefined) =>
  value !== null && value === end;

/** The value each input was last given, so a redraw is told from a change. */
const shown = new WeakMap<HTMLInputElement, number | null>();

/** Shows `value`. Text being typed stays while it is a way to write the value,
 * and while the value has not changed: an owner may redraw at any time. */
export function showNumber(
  input: HTMLInputElement,
  value: number | null,
  format?: Intl.NumberFormatOptions,
) {
  const isTyping = document.activeElement === input;
  const isRedraw = shown.get(input) === value;
  shown.set(input, value);
  if (isTyping && (isRedraw || parseNumber(input.value, format) === value))
    return;
  input.value = writeNumber(value, format);
}

type NumberOptions = {
  value: () => number | null;
  rules: () => NumberRules;
  onChange: (value: number | null) => void;
  /** Typing, a press, a held key or a drag that changed the value ended. */
  onCommit: (value: number | null) => void;
};

const HOLD_DELAY = 400;
const HOLD_PACE = 60;
const PIXELS_PER_STEP = 2;

export function watchNumber(
  input: HTMLInputElement,
  { value, rules, onChange, onCommit }: NumberOptions,
): () => void {
  const field = input.closest<HTMLElement>('[data-slot="field"]')!;
  const events = new AbortController();
  const { signal } = events;
  let isTyped = false;
  let isPending = false;

  /** Lets the owner answer, then shows the value it holds. */
  async function change(next: number | null) {
    if (next === value()) return;
    isPending = true;
    onChange(next);
    await Promise.resolve();
    shown.delete(input);
    showNumber(input, value(), rules().format);
  }

  function step(count: number, from = value()) {
    if (input.disabled || input.readOnly) return;
    // At an end of the range a step only drops what was typed past it.
    if (isTyped) input.value = writeNumber(value(), rules().format);
    isTyped = false;
    void change(stepNumber(from, count, rules()));
  }

  /** Waits for a frame, by when every framework has drawn the last change. */
  function commit() {
    if (!isPending) return;
    isPending = false;
    requestAnimationFrame(() => {
      if (!signal.aborted) onCommit(value());
    });
  }

  function type() {
    isTyped = true;
    const { format, min = -Infinity, max = Infinity } = rules();
    const next = parseNumber(input.value, format);
    if (next === undefined) return;
    // On the way to 15 the text reads 1, which may be under the minimum.
    if (next === null || (next >= min && next <= max)) void change(next);
  }

  async function finishTyping() {
    if (!isTyped) return;
    isTyped = false;
    const typed = parseNumber(input.value, rules().format);
    if (typed !== undefined)
      void change(typed === null ? null : settleNumber(typed, rules()));

    await Promise.resolve();
    input.value = writeNumber(value(), rules().format);
    commit();
  }

  function press(event: KeyboardEvent) {
    const { min, max } = rules();
    const large = event.shiftKey ? LARGE_STEP : 1;
    const moves: Record<string, (() => void) | false> = {
      ArrowUp: () => step(large),
      ArrowDown: () => step(-large),
      PageUp: () => step(LARGE_STEP),
      PageDown: () => step(-LARGE_STEP),
      Home: min !== undefined && (() => step(0, min)),
      End: max !== undefined && (() => step(0, max)),
    };

    if (event.key === "Enter") void finishTyping();
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  }

  input.addEventListener("input", type, { signal });
  input.addEventListener("blur", finishTyping, { signal });
  input.addEventListener("keydown", press, { signal });
  input.addEventListener("keyup", () => !isTyped && commit(), { signal });

  watchSteppers(field, { step, commit, signal });
  watchScrub(field, input, { value, step, commit, signal });
  return () => events.abort();
}

type Stepping = {
  step: (count: number, from?: number | null) => void;
  commit: () => void;
  signal: AbortSignal;
};

/** A press steps once, and a press that is held goes on stepping. */
function watchSteppers(field: HTMLElement, { step, commit, signal }: Stepping) {
  let timer: ReturnType<typeof setTimeout>;
  let hasRepeated = false;

  const stepperOf = (event: Event) =>
    (event.target as Element).closest<HTMLButtonElement>("button[data-step]");
  const countOf = (button: HTMLElement, event: MouseEvent) =>
    Number(button.dataset.step) * (event.shiftKey ? LARGE_STEP : 1);

  function stop() {
    clearTimeout(timer);
    commit();
  }

  function hold(event: PointerEvent) {
    const button = stepperOf(event);
    hasRepeated = false;
    if (!button || event.button !== 0) return;

    button.setPointerCapture(event.pointerId);
    const count = countOf(button, event);
    timer = setTimeout(function again() {
      if (button.disabled) return stop();
      hasRepeated = true;
      step(count);
      timer = setTimeout(again, HOLD_PACE);
    }, HOLD_DELAY);
  }

  function click(event: MouseEvent) {
    const button = stepperOf(event);
    // A click with no pointer comes from a screen reader.
    if (!button || (hasRepeated && event.detail > 0)) return;
    step(countOf(button, event));
    commit();
  }

  field.addEventListener("pointerdown", hold, { signal });
  field.addEventListener("lostpointercapture", stop, { signal });
  field.addEventListener("click", click, { signal });
  signal.addEventListener("abort", () => clearTimeout(timer));
}

/** Dragging the label sideways turns it into a dial. */
function watchScrub(
  field: HTMLElement,
  input: HTMLInputElement,
  { value, step, commit, signal }: Stepping & { value: () => number | null },
) {
  let start: { x: number; value: number | null; label: Element } | undefined;
  let last = 0;

  function begin(event: PointerEvent) {
    const label = (event.target as Element).closest(
      '[data-slot="field-label"]',
    );
    if (!label || !input.matches("[data-scrub]")) return;
    start = { x: event.clientX, value: value(), label };
    last = 0;
  }

  function drag(event: PointerEvent) {
    if (!start || event.buttons === 0) return;
    const count = Math.trunc((event.clientX - start.x) / PIXELS_PER_STEP);
    if (count === last) return;

    start.label.setPointerCapture(event.pointerId);
    last = count;
    step(count, start.value);
  }

  function end() {
    start = undefined;
    commit();
  }

  /** The click that ends a drag must not put the caret in the input. */
  function click(event: MouseEvent) {
    if (last !== 0) event.preventDefault();
    last = 0;
  }

  field.addEventListener("pointerdown", begin, { signal });
  field.addEventListener("pointermove", drag, { signal });
  field.addEventListener("lostpointercapture", end, { signal });
  field.addEventListener("click", click, { signal });
}
