<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/ink.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type InkLabels,
    INK_LABELS,
    ink,
    INK_TOOLS,
    INK_ACTIONS,
    INK_ZOOM_OUT,
    INK_ZOOM_IN,
  } from "@risinghq/ui/ink";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, untrack, ref } from "../part.ts";
  import Icon from "./Icon.svelte";
  import type { InkProps } from "./shared.ts";

  import "@risinghq/ui/theme/ink.css";

  const props: InkProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const print = () => props.children;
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
</script>

<div
  data-slot="ink"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
>
  <div data-slot="ink-bar">
    {#each INK_TOOLS as [tool, key, path]}<button
        type="button"
        data-slot="ink-tool"
        data-tool={tool}
        aria-label={name(tool)}
        aria-keyshortcuts={key}
        title={`${name(tool)} (${key})`}><Icon {path}></Icon></button
      >{/each}{#each INK_ACTIONS as [action, path]}<button
        type="button"
        data-slot="ink-action"
        data-action={action}
        aria-label={name(action)}
        title={name(action)}><Icon {path}></Icon></button
      >{/each}{@render draw(props.actions)}
  </div>
  <div data-slot="ink-view">
    {#if print()}<div data-slot="ink-print">
        {@render draw(print())}
      </div>{/if}<canvas
      data-slot="ink-canvas"
      tabindex="0"
      role="img"
      aria-label={props.label}
    ></canvas>
    <div data-slot="ink-zoom">
      <button
        type="button"
        data-slot="ink-action"
        data-action="zoomOut"
        aria-label={name("zoomOut")}
        title={name("zoomOut")}><Icon path={INK_ZOOM_OUT}></Icon></button
      ><button
        type="button"
        data-slot="ink-action"
        data-action="showAll"
        title={name("showAll")}>100%</button
      ><button
        type="button"
        data-slot="ink-action"
        data-action="zoomIn"
        aria-label={name("zoomIn")}
        title={name("zoomIn")}><Icon path={INK_ZOOM_IN}></Icon></button
      >
    </div>
  </div>
</div>
