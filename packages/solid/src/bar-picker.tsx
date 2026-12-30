// Bars to pick one of. Painted by the theme's bar-picker.css and run by
// @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";

import "@risinghq/ui/theme/bar-picker.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type BarPickerBar = {
  value: string;
  /** Stands under the bar. */
  label: string;
  amount: number;
  /** Stands in the cap. Defaults to the amount. */
  text?: string;
};

export type BarPickerProps = {
  /** Names what is picked, such as "Hour". */
  label: string;
  bars: BarPickerBar[];
  /** The amount of a full bar. Defaults to the largest. */
  max?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: JSX.CSSProperties;
};

export function BarPicker(props: BarPickerProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue));
  const value = createMemo(() => props.value ?? own());
  const max = createMemo(
    () => props.max ?? Math.max(1, ...props.bars.map(({ amount }) => amount)),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    props.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? radioItems(el, () => ({ onPick })) : undefined,
  );

  return (
    <div
      data-slot="bar-picker"
      role="radiogroup"
      aria-label={props.label}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <For each={props.bars}>
        {(bar) => (
          <button
            type="button"
            role="radio"
            data-slot="bar-picker-item"
            data-value={bar.value}
            aria-label={`${bar.label}, ${bar.text ?? bar.amount}`}
            aria-checked={bar.value === value() ? "true" : "false"}
            tabindex={bar.value === (value() ?? props.bars[0]?.value) ? 0 : -1}
            style={{ "--bar-share": bar.amount / max() }}
          >
            <span data-slot="bar-picker-column">
              <span data-slot="bar-picker-cap">{bar.text ?? bar.amount}</span>
              <span data-slot="bar-picker-bar" />
            </span>
            <span data-slot="bar-picker-label">{bar.label}</span>
          </button>
        )}
      </For>
    </div>
  );
}
