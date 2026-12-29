// Items that circle the chosen one. Painted by the theme's orbit-picker.css and
// run by @risinghq/ui/orbit-picker.

import { orbitPicker } from "@risinghq/ui/orbit-picker";

import "@risinghq/ui/theme/orbit-picker.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type OrbitPickerOption = {
  value: string;
  /** Names the item for a screen reader. */
  label: string;
  /** Draws it. An <img> fills the item. */
  content: () => JSX.Element;
};

export type OrbitPickerProps = {
  /** Names what is picked, such as "Friend". */
  label: string;
  /** Best an odd number: one in the middle, and large and small in turn. */
  options: OrbitPickerOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  class?: string;
  style?: JSX.CSSProperties;
};

export function OrbitPicker(props: OrbitPickerProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(
    untrack(() => props.defaultValue ?? props.options[0]?.value),
  );
  const value = createMemo(() => props.value ?? own());
  /** Where the middle was at the start. The script trades seats from there. */
  const first = untrack(() =>
    props.options.findIndex((option) => option.value === value()),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    props.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? orbitPicker(el, () => ({ onPick })) : undefined,
  );

  return (
    <div
      data-slot="orbit-picker"
      role="radiogroup"
      aria-label={props.label}
      class={props.class}
      style={{ ...props.style, "--orbit-picker-count": props.options.length }}
      ref={setRoot}
    >
      <div data-slot="orbit-picker-ring">
        <For each={props.options}>
          {(option, index) => (
            <button
              type="button"
              role="radio"
              data-slot="orbit-picker-item"
              data-value={option.value}
              aria-label={option.label}
              aria-checked={option.value === value() ? "true" : "false"}
              tabindex={option.value === value() ? 0 : -1}
              style={{
                "--orbit-picker-seat": index() - (index() > first ? 1 : 0),
              }}
            >
              {option.content()}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
