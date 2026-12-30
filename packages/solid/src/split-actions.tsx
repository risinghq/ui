// Two buttons, each of which opens into two choices and a way back. Painted by
// the theme's split-actions.css and run by @risinghq/ui/split-actions.

import { splitActions } from "@risinghq/ui/split-actions";

import "@risinghq/ui/theme/split-actions.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal } from "solid-js";

import { useWords } from "./words.tsx";

export type SplitActionsOption = {
  value: string;
  label: string;
  /** Draws an <svg>. */
  icon?: () => JSX.Element;
};

export type SplitAction = {
  label: string;
  /** Draws an <svg>, shown on a round ground. */
  icon: () => JSX.Element;
  /** The ground under the icon. Defaults to the accent. */
  color?: string;
  options: [SplitActionsOption, SplitActionsOption];
};

export type SplitActionsProps = {
  /** Names the group, such as "Move money". */
  label: string;
  actions: [SplitAction, SplitAction];
  /** Runs with the value of the choice that was pressed. */
  onSelect: (value: string) => void;
  /** Names the button that goes back. Defaults to "Back". */
  backLabel?: string;
  class?: string;
};

export function SplitActions(props: SplitActionsProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(root, (el) => (el ? splitActions(el, work) : undefined));

  const Back = () => (
    <button
      type="button"
      data-slot="split-actions-back"
      aria-label={props.backLabel ?? words.back}
    >
      <Cross />
    </button>
  );
  const Options = (row: { of: SplitAction }) => (
    <For each={row.of.options}>
      {(option) => (
        <button
          type="button"
          data-slot="split-actions-option"
          data-value={option.value}
        >
          {option.icon?.()}
          <span>{option.label}</span>
        </button>
      )}
    </For>
  );

  return (
    <span
      data-slot="split-actions"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <svg data-slot="split-actions-picture" aria-hidden="true">
        <path data-slot="split-actions-shell" />
      </svg>
      <span data-slot="split-actions-row" data-of="rest">
        <For each={props.actions}>
          {(action) => (
            <button type="button" data-slot="split-actions-trigger">
              <span
                data-slot="split-actions-icon"
                style={{ "--split-actions-color": action.color }}
              >
                {action.icon()}
              </span>
              <span>{action.label}</span>
            </button>
          )}
        </For>
      </span>
      <span
        data-slot="split-actions-row"
        data-of="first"
        role="group"
        aria-label={props.actions[0].label}
        inert
      >
        <Options of={props.actions[0]} />
        <Back />
      </span>
      <span
        data-slot="split-actions-row"
        data-of="second"
        role="group"
        aria-label={props.actions[1].label}
        inert
      >
        <Back />
        <Options of={props.actions[1]} />
      </span>
    </span>
  );
}

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="4"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="m4 4 16 16M20 4 4 20" />
  </svg>
);
