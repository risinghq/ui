<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/hover-preview.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { hoverPreview } from "@risinghq/ui/hover-preview";

  import { createSignal, createEffect, ref } from "../part.svelte.ts";
  import type { HoverPreviewProps } from "./shared.ts";

  import "@risinghq/ui/theme/hover-preview.css";

  const props: HoverPreviewProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? hoverPreview(el) : undefined));
</script>

<div
  data-slot="hover-preview"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
>
  {#each props.items as item (item.value)}{#if item.href}<a
        data-slot="hover-preview-item"
        href={item.href}
        onclick={() => props.onSelect?.(item.value)}>{item.label}</a
      >{:else}<button
        type="button"
        data-slot="hover-preview-item"
        onclick={() => props.onSelect?.(item.value)}>{item.label}</button
      >{/if}{/each}<span data-slot="hover-preview-card" aria-hidden="true"
    ><span data-slot="hover-preview-face"
      >{#each props.items as item (item.value)}<span
          data-slot="hover-preview-picture">{@render item.preview()}</span
        >{/each}</span
    ></span
  >
</div>
