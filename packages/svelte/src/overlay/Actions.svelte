<script lang="ts">
  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";

  let { value }: { value: Child } = $props();
</script>

{#if value}<footer data-slot="overlay-actions"><Content {value} /></footer>{/if}
