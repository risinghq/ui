// A bar that names what is open, and whose last button parts into actions.
// Painted by the theme's title-bar.css and run by @risinghq/ui/title-bar.

import { titleBar } from "@risinghq/ui/title-bar";

import "@risinghq/ui/theme/title-bar.css";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

import { useWords } from "./words.tsx";

export type TitleBarAction = {
  value: string;
  /** Names the button, which shows only its icon. */
  label: string;
  /** Draws an <svg>. */
  icon: () => JSX.Element;
};

export type TitleBarProps = {
  title: string;
  /** A second line under the title. */
  detail?: string;
  /** Draws the picture before the title, such as an <img>. */
  picture?: () => JSX.Element;
  /** Up to three. */
  actions: TitleBarAction[];
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
  /** Shows a way back at the start, and runs when it is pressed. */
  onBack?: () => void;
  backLabel?: string;
  /** Names the button that shows and hides the actions. */
  moreLabel?: string;
  class?: string;
};

export function TitleBar(props: TitleBarProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(
    () => [root(), props.actions, !props.onBack] as const,
    ([el]) => (el ? titleBar(el, work) : undefined),
  );

  return (
    <div data-slot="title-bar" class={props.class} ref={setRoot}>
      <svg data-slot="title-bar-picture" aria-hidden="true">
        <path data-slot="title-bar-edge" />
        <path data-slot="title-bar-ground" />
      </svg>
      <Show when={props.onBack}>
        <button
          type="button"
          data-slot="title-bar-back"
          aria-label={props.backLabel ?? words.back}
          onClick={() => props.onBack?.()}
        >
          <Line d="m15 5-7 7 7 7" />
        </button>
      </Show>
      <div data-slot="title-bar-subject">
        <Show when={props.picture}>
          <span data-slot="title-bar-cover">{props.picture?.()}</span>
        </Show>
        <span data-slot="title-bar-text">
          <span data-slot="title-bar-title">{props.title}</span>
          <Show when={props.detail}>
            <span data-slot="title-bar-detail">{props.detail}</span>
          </Show>
        </span>
      </div>
      <For each={props.actions}>
        {(action, index) => (
          <button
            type="button"
            data-slot="title-bar-action"
            data-value={action.value}
            aria-label={action.label}
            style={{ "--place": props.actions.length - index() }}
            inert
          >
            {action.icon()}
          </button>
        )}
      </For>
      <button
        type="button"
        data-slot="title-bar-more"
        aria-label={props.moreLabel ?? words.actions}
        aria-expanded="false"
      >
        <Line d="M5 12h.01M12 12h.01M19 12h.01" />
        <Line d="m6 6 12 12M18 6 6 18" />
      </button>
    </div>
  );
}

const Line = (props: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={props.d} />
  </svg>
);
