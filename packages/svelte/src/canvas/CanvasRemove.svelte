<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Trash } from "../icons.ts";
  import CanvasButton from "./CanvasButton.svelte";
  import type { Button } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: Button = $props();
</script>

<CanvasButton {...props} action="remove"
  >{#snippet icon()}<Trash></Trash>{/snippet}</CanvasButton
>
