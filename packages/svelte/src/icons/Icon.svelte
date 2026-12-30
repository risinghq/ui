<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/icons.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";

  const props: { children: Content } = $props();
</script>

<svg
  viewBox="0 0 16 16"
  width="16"
  height="16"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true">{@render draw(props.children)}</svg
>
