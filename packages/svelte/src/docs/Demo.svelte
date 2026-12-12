<!-- Live components under a label bar that names them. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<section class="demo"><h3>{title}</h3>{@render children?.()}</section>
