// One box that moves between its views. Painted by the theme's morph.css and
// run by @risinghq/ui/morph.

import { morph } from "@risinghq/ui/morph";

import "@risinghq/ui/theme/morph.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createSignal } from "solid-js";

export type MorphProps = {
  /** The name of the view to show. */
  view: string;
  /**
   * Draws each view, by name. All of them stay on the page, and the hidden
   * ones are inert. Give each at least one element: bare text does not fade.
   */
  views: Record<string, () => JSX.Element>;
  /** Both views travel along with the element they share, as in a menu. */
  carry?: boolean;
  class?: string;
  /** The look of the box: its radius and ground may change with the view. */
  style?: JSX.CSSProperties;
};

export function Morph(props: MorphProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? morph(el) : undefined));

  return (
    <div
      data-slot="morph"
      data-view={props.view}
      data-carry={props.carry ? "" : undefined}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <For each={Object.keys(props.views)}>
        {(name) => (
          <div
            data-slot="morph-view"
            data-name={name}
            data-active={name === props.view ? "" : undefined}
            inert={name !== props.view}
          >
            {props.views[name]!()}
          </div>
        )}
      </For>
    </div>
  );
}
