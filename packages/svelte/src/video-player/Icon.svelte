<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video-player.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The icon of a toggle's state; the theme shows the one that applies.
-->
<script lang="ts">
  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";

  import "@risinghq/ui/theme/video-player.css";

  const props: { state?: "off" | "on"; children: Content } = $props();
</script>

<svg
  data-icon={props.state}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true">{@render draw(props.children)}</svg
>
