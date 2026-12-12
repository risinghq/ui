<!-- A named scrolling region with a thin themed scrollbar and edge fades. A
  table inside keeps its header row in view. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    ScrollArea as Base,
    ScrollAreaContent,
    ScrollAreaScrollbar,
    ScrollAreaThumb,
    ScrollAreaViewport,
  } from "@ui-sdk/svelte/scroll-area";
  import type { Snippet } from "svelte";
  import type { ClassValue } from "svelte/elements";

  let {
    label,
    height,
    class: cls,
    children,
  }: {
    /** Names the region for screen readers. */
    label: string;
    /** A CSS length, like "16rem". Without it, give the area a height. */
    height?: string;
    class?: ClassValue;
    children?: Snippet;
  } = $props();
</script>

<Base class={cls} style={height ? `--scroll-area-height: ${height}` : undefined}>
  <ScrollAreaViewport role="region" aria-label={label}>
    <ScrollAreaContent>{@render children?.()}</ScrollAreaContent>
  </ScrollAreaViewport>
  <ScrollAreaScrollbar orientation="vertical"><ScrollAreaThumb /></ScrollAreaScrollbar>
</Base>
