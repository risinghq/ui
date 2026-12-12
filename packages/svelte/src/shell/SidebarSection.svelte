<!-- A titled group of SidebarLinks. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  let { title, children }: { title?: string; children?: Snippet } = $props();
</script>

<section>
  {#if title}<h2>{title}</h2>{/if}
  <ul>{@render children?.()}</ul>
</section>
