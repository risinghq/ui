<script module lang="ts">
  import type { Content } from "./content.ts";

  export { draw };
</script>

{#snippet draw(value: Content)}
  {#if typeof value === "function"}{@render value()}{:else if typeof value !== "boolean"}{value}{/if}
{/snippet}
