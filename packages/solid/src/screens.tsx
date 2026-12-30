// The screens of an app, one shown at a time. Painted by the theme's screens.css
// and run by @risinghq/ui/screens.

import { screens } from "@risinghq/ui/screens";

import "@risinghq/ui/theme/screens.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createSignal } from "solid-js";

export type ScreensItem = { value: string; content: () => JSX.Element };

export type ScreensProps = {
  /** The one that is shown. */
  value: string;
  /** In the order of the menu that leads to them: a later one comes from the
   * right. */
  screens: ScreensItem[];
  class?: string;
  style?: JSX.CSSProperties;
};

export function Screens(props: ScreensProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? screens(el) : undefined));

  return (
    <div
      data-slot="screens"
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <For each={props.screens}>
        {(screen) => (
          <div
            data-slot="screen"
            data-active={screen.value === props.value ? "" : undefined}
          >
            {screen.content()}
          </div>
        )}
      </For>
    </div>
  );
}
