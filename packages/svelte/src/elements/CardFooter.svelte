<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A sunken strip across the bottom of the card, for actions or a summary.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: Attrs<HTMLElement> = $props();
</script>

<footer {...omit(props, "children")} data-slot="card-footer">
  {@render draw(props.children)}
</footer>
