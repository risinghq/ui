// A button that shows one of a few choices, and opens a bubble with all of them
// side by side. Painted by the theme's bubble-select.css and run by
// @risinghq/ui/bubble-select.

import { bubbleSelect } from "@risinghq/ui/bubble-select";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/bubble-select.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type BubbleOption = {
  value: string;
  label: string;
  /** Draws an <svg>. It is shown on the button and on the choice. */
  icon?: () => JSX.Element;
};

export type BubbleSelectProps = {
  /** Names what is picked, such as "Who can see this". */
  label: string;
  /** Two to four, which fit side by side. */
  options: BubbleOption[];
  value?: string;
  /** The choice at the start. Defaults to the first option's. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  class?: string;
};

export function BubbleSelect(props: BubbleSelectProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(
    untrack(() => props.defaultValue ?? props.options[0]?.value),
  );
  const value = createMemo(() => props.value ?? own());
  const current = createMemo(
    () => props.options.find((option) => option.value === value())?.label ?? "",
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    props.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? bubbleSelect(el, () => ({ onPick })) : undefined,
  );

  return (
    <span data-slot="bubble-select" class={props.class} ref={setRoot}>
      <button
        type="button"
        data-slot="bubble-select-trigger"
        aria-label={`${props.label}: ${current()}`}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={props.disabled}
      >
        <span data-slot="bubble-select-icons" aria-hidden="true">
          <For each={props.options}>
            {(option) => (
              <span data-current={option.value === value() ? "" : undefined}>
                {option.icon?.()}
              </span>
            )}
          </For>
        </span>
        <span data-slot="bubble-select-word">{current()}</span>
        <span data-slot="bubble-select-moving" aria-hidden="true">
          <span data-slot="letters" />
        </span>
        <svg
          data-slot="bubble-select-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="4"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m3 7.5 9 9 9-9" />
        </svg>
      </button>
      <span
        data-slot="bubble-select-bubble"
        role="menu"
        aria-label={props.label}
        aria-orientation="horizontal"
        inert
      >
        <For each={props.options}>
          {(option) => (
            <button
              type="button"
              role="menuitemradio"
              tabindex={-1}
              data-slot="bubble-select-choice"
              data-value={option.value}
              aria-checked={option.value === value() ? "true" : "false"}
            >
              {option.icon?.()}
              <span>{option.label}</span>
            </button>
          )}
        </For>
      </span>
    </span>
  );
}
