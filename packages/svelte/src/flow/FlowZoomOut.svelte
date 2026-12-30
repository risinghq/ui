<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Minus } from "../icons.ts";
  import FlowButton from "./FlowButton.svelte";
  import type { Button } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: Button = $props();
</script>

<FlowButton {...props} tool="zoomOut"
  >{#snippet icon()}<Minus></Minus>{/snippet}</FlowButton
>
