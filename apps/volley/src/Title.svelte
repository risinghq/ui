<!-- @component The name of a screen, with one thing to do at its end. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  const { title, children }: { title: string; children: Snippet } = $props();
</script>

<div class="title">
  <h1>{title}</h1>
  {@render children()}
</div>

<style>
  .title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-block-size: 2.375rem;
  }

  h1 {
    margin: 0;
    font-size: 2.125rem;
    font-weight: 450;
    letter-spacing: -0.045em;
    line-height: 1.1;
  }
</style>
