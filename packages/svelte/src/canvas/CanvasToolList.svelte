<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Every tool the canvas allows, then the colours.
-->
<script lang="ts">
  import { useContext } from "../part.svelte.ts";
  import CanvasColors from "./CanvasColors.svelte";
  import CanvasToolButton from "./CanvasToolButton.svelte";
  import { BarContext } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const state = useContext(BarContext)!;
</script>

{#each state.tools ?? [] as tool}<CanvasToolButton value={tool}
  ></CanvasToolButton>{/each}{#if !state.readonly}<CanvasColors
  ></CanvasColors>{/if}
