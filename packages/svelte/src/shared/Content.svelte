<!-- Renders a Child prop: a snippet is called, text is printed. -->
<script lang="ts">
  import type { Child } from "../types.ts";

  let { value }: { value: Child } = $props();
</script>

{#if typeof value === "function"}{@render value()}{:else if value != null && value !== false}{value}{/if}
