<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The zoom, as a percentage.
-->
<script lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";

  import { parts } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: SvelteHTMLElements["span"] = $props();
</script>

<parts.Zoom {...props as object}></parts.Zoom>
