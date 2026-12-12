<script lang="ts">
  import type { Attrs } from "../types.ts";

  let {
    level = 3,
    children,
    ...rest
  }: Attrs & {
    /** The heading level; 2 for a card directly under the page title. */
    level?: 2 | 3 | 4;
  } = $props();
</script>

<svelte:element this={`h${level}`} {...rest} data-slot="card-title">
  {@render children?.()}
</svelte:element>
