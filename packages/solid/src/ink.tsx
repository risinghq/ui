// An endless sheet to write on by hand, with a pen, a mouse or a finger. Painted
// by the theme's ink.css and run by @risinghq/ui/ink.

import {
  ink,
  INK_ACTIONS,
  INK_LABELS,
  INK_TOOLS,
  INK_ZOOM_IN,
  INK_ZOOM_OUT,
  type InkLabels,
  type InkStroke,
} from "@risinghq/ui/ink";

import "@risinghq/ui/theme/ink.css";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  children,
  createEffect,
  createSignal,
  untrack,
} from "solid-js";

export type { InkLabels, InkStroke } from "@risinghq/ui/ink";

export type InkProps = {
  /** What the sheet is for, such as "Working for question 3". */
  label: string;
  /** What the sheet shows first. Mount a new sheet to show another drawing. */
  defaultValue?: InkStroke[];
  /** Receives every stroke after each change, as plain data to save. */
  onValueChange?: (strokes: InkStroke[]) => void;
  /** The names of the buttons, for another language. */
  labels?: Partial<InkLabels>;
  /** Lets the sheet's keys work from anywhere on the page, for its main sheet. */
  pageKeys?: boolean;
  /** The caller's own buttons, after the sheet's. Give each `data-slot="ink-action"`. */
  actions?: JSX.Element;
  /** Printed on the paper: ink goes over it, and nothing moves or erases it. */
  children?: JSX.Element;
  class?: string;
};

function Icon(props: { path: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={props.path} />
    </svg>
  );
}

export function Ink(props: InkProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  const print = children(() => props.children);
  const name = (tool: keyof InkLabels) =>
    props.labels?.[tool] ?? INK_LABELS[tool];
  createEffect(root, (el) =>
    el
      ? ink(el, {
          strokes: untrack(() => props.defaultValue),
          onChange: (strokes) => props.onValueChange?.(strokes),
          pageKeys: untrack(() => props.pageKeys),
        })
      : undefined,
  );

  return (
    <div
      data-slot="ink"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <div data-slot="ink-bar">
        <For each={INK_TOOLS}>
          {([tool, key, path]) => (
            <button
              type="button"
              data-slot="ink-tool"
              data-tool={tool}
              aria-label={name(tool)}
              aria-keyshortcuts={key}
              title={`${name(tool)} (${key})`}
            >
              <Icon path={path} />
            </button>
          )}
        </For>
        <For each={INK_ACTIONS}>
          {([action, path]) => (
            <button
              type="button"
              data-slot="ink-action"
              data-action={action}
              aria-label={name(action)}
              title={name(action)}
            >
              <Icon path={path} />
            </button>
          )}
        </For>
        {props.actions}
      </div>
      <div data-slot="ink-view">
        <Show when={print()}>
          <div data-slot="ink-print">{print()}</div>
        </Show>
        <canvas
          data-slot="ink-canvas"
          tabindex="0"
          role="img"
          aria-label={props.label}
        />
        <div data-slot="ink-zoom">
          <button
            type="button"
            data-slot="ink-action"
            data-action="zoomOut"
            aria-label={name("zoomOut")}
            title={name("zoomOut")}
          >
            <Icon path={INK_ZOOM_OUT} />
          </button>
          <button
            type="button"
            data-slot="ink-action"
            data-action="showAll"
            title={name("showAll")}
          >
            100%
          </button>
          <button
            type="button"
            data-slot="ink-action"
            data-action="zoomIn"
            aria-label={name("zoomIn")}
            title={name("zoomIn")}
          >
            <Icon path={INK_ZOOM_IN} />
          </button>
        </div>
      </div>
    </div>
  );
}
