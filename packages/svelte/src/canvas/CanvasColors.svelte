<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One swatch for each colour in the palette.
-->
<script lang="ts">
  import type { Without } from "../content.ts";
  import { parts, type Div } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: Without<Div, "children"> = $props();
</script>

<parts.Colors {...props as object}
  >{#snippet children(state)}{#each state.palette as color}<parts.Color
        value={color}
      ></parts.Color>{/each}{/snippet}</parts.Colors
>
