// A status shown as a dot on a person's picture, which opens into a row of
// choices. Painted by the theme's status-picker.css and run by
// @risinghq/ui/status-picker.

import { statusPicker } from "@risinghq/ui/status-picker";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/status-picker.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type StatusOption = {
  value: string;
  /** Names the status, over the choice and to a screen reader. */
  label: string;
  /** An <svg>, shown on the open choice. */
  icon?: JSX.Element;
  /** Any CSS colour: the dot's, and the choice's behind its icon. */
  color?: string;
};

export type StatusPickerProps = {
  /** Names what is picked, such as "Your status". */
  label: string;
  options: StatusOption[];
  value?: string;
  /** The status at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** The person's picture: an `Avatar`, or any one element. */
  children: JSX.Element;
  class?: string;
};

export function StatusPicker(props: StatusPickerProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const options = createMemo(() => props.options);
  const [own, setOwn] = createSignal(
    untrack(() => props.defaultValue ?? options()[0]?.value),
  );
  const value = createMemo(() => props.value ?? own());
  const current = createMemo(() =>
    options().find((option) => option.value === value()),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    props.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? statusPicker(el, () => ({ onPick })) : undefined,
  );

  return (
    <span
      data-slot="status-picker"
      class={props.class}
      ref={setRoot}
      style={{ "--count": options().length }}
    >
      <span data-slot="status-picker-picture">{props.children}</span>
      <button
        type="button"
        data-slot="status-picker-dot"
        aria-label={`${props.label}: ${current()?.label ?? ""}`}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={props.disabled}
      />
      <span
        data-slot="status-picker-row"
        role="menu"
        aria-label={props.label}
        aria-orientation="horizontal"
        inert
      >
        <For each={options()}>
          {(option, index) => (
            <button
              type="button"
              role="menuitemradio"
              tabindex={-1}
              data-slot="status-picker-choice"
              data-value={option.value}
              aria-label={option.label}
              aria-checked={option.value === value() ? "true" : "false"}
              style={{ "--index": index(), "--color": option.color }}
            >
              {option.icon}
            </button>
          )}
        </For>
      </span>
      <span data-slot="status-picker-tip" aria-hidden="true">
        <span data-slot="letters" />
      </span>
    </span>
  );
}
