// A group of buttons or links with one card that glides to the item under the
// pointer and shows its picture. Painted by the theme's hover-preview.css and
// run by @risinghq/ui/hover-preview.

import { hoverPreview } from "@risinghq/ui/hover-preview";

import "@risinghq/ui/theme/hover-preview.css";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createSignal } from "solid-js";

export type HoverPreviewItem = {
  value: string;
  label: string;
  /** Draws what the card shows: an <img>, which fills it, or anything else. */
  preview: () => JSX.Element;
  /** Makes the item a link. */
  href?: string;
};

export type HoverPreviewProps = {
  /** Names the group, such as "Styles". */
  label: string;
  items: HoverPreviewItem[];
  /** Runs with the value of the item that was pressed. */
  onSelect?: (value: string) => void;
  class?: string;
};

export function HoverPreview(props: HoverPreviewProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? hoverPreview(el) : undefined));

  return (
    <div
      data-slot="hover-preview"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <For each={props.items}>
        {(item) => (
          <Show
            when={item.href}
            fallback={
              <button
                type="button"
                data-slot="hover-preview-item"
                onClick={() => props.onSelect?.(item.value)}
              >
                {item.label}
              </button>
            }
          >
            <a
              data-slot="hover-preview-item"
              href={item.href}
              onClick={() => props.onSelect?.(item.value)}
            >
              {item.label}
            </a>
          </Show>
        )}
      </For>
      <span data-slot="hover-preview-card" aria-hidden="true">
        <span data-slot="hover-preview-face">
          <For each={props.items}>
            {(item) => (
              <span data-slot="hover-preview-picture">{item.preview()}</span>
            )}
          </For>
        </span>
      </span>
    </div>
  );
}
