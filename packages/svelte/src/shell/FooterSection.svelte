<script lang="ts">
  import type { Snippet } from "svelte";

  let { title, children }: { title?: string; children?: Snippet } = $props();
</script>

<section>
  <h2>{title}</h2>
  <ul>{@render children?.()}</ul>
</section>
