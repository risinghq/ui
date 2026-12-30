// Chips to pick one of. Painted by the theme's chip-picker.css and run by
// @risinghq/ui/radio-items.

import { radioItems } from "@risinghq/ui/radio-items";

import "@risinghq/ui/theme/chip-picker.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type ChipPickerOption = {
  value: string;
  label: string;
  /** Draws the chip in place of the label, which still names it. */
  content?: () => JSX.Element;
};

export type ChipPickerProps = {
  /** Names what is picked, such as "Day". */
  label: string;
  options: ChipPickerOption[];
  /** Makes the chips one width, and as wide as the row together. */
  fill?: boolean;
  value?: string;
  /** The choice at the start. Defaults to none. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: JSX.CSSProperties;
};

export function ChipPicker(props: ChipPickerProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue));
  const value = createMemo(() => props.value ?? own());
  const onPick = (picked: string) => {
    setOwn(picked);
    props.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? radioItems(el, () => ({ onPick })) : undefined,
  );

  return (
    <div
      data-slot="chip-picker"
      role="radiogroup"
      aria-label={props.label}
      data-fill={props.fill ? "" : undefined}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <For each={props.options}>
        {(option) => (
          <button
            type="button"
            role="radio"
            data-slot="chip-picker-item"
            data-value={option.value}
            aria-label={option.label}
            aria-checked={option.value === value() ? "true" : "false"}
            tabindex={
              option.value === (value() ?? props.options[0]?.value) ? 0 : -1
            }
          >
            {option.content?.() ?? option.label}
          </button>
        )}
      </For>
    </div>
  );
}
