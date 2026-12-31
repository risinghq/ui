// A round button that opens a ring of actions around itself. Painted by the
// theme's radial-menu.css and run by @risinghq/ui/radial-menu.

import { radialMenu } from "@risinghq/ui/radial-menu";

import "@risinghq/ui/theme/radial-menu.css";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

export type RadialMenuItem = {
  value: string;
  /** Names the action to a screen reader. */
  label: string;
  /** An <svg>. */
  icon: JSX.Element;
  /** Any CSS colour, behind the icon. */
  color?: string;
};

export type RadialMenuProps = {
  /** Names the button, such as "Create". */
  label: string;
  /** Clockwise, from the top. */
  items: RadialMenuItem[];
  onSelect: (value: string) => void;
  /** What the button shows. Defaults to a plus, which turns into a cross. */
  icon?: JSX.Element;
  disabled?: boolean;
  class?: string;
};

export function RadialMenu(props: RadialMenuProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const items = createMemo(() => props.items);
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(root, (el) => (el ? radialMenu(el, work) : undefined));

  return (
    <span
      data-slot="radial-menu"
      class={props.class}
      ref={setRoot}
      style={{ "--count": items().length }}
    >
      <span
        data-slot="radial-menu-ring"
        role="menu"
        aria-label={props.label}
        inert
      >
        <For each={items()}>
          {(item, index) => (
            <button
              type="button"
              role="menuitem"
              tabindex={-1}
              data-slot="radial-menu-item"
              data-value={item.value}
              aria-label={item.label}
              style={{ "--index": index(), "--color": item.color }}
            >
              {item.icon}
            </button>
          )}
        </For>
      </span>
      <button
        type="button"
        data-slot="radial-menu-trigger"
        aria-label={props.label}
        aria-haspopup="menu"
        aria-expanded="false"
        disabled={props.disabled}
      >
        <Show when={props.icon} fallback={<Plus />}>
          {(icon) => icon()}
        </Show>
      </button>
    </span>
  );
}

const Plus = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="5"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M12 3v18M3 12h18" />
  </svg>
);
