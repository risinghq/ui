<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Buttons or links, the primary one first.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { Attrs } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";

  const props: Attrs<HTMLDivElement> = $props();
</script>

<div {...omit(props, "children")} data-slot="actions">
  {@render draw(props.children)}
</div>
