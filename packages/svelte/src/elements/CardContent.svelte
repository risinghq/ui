<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLDivElement> = $props();
</script>

<div {...omit(props, "children")} data-slot="card-content">
  {@render draw(props.children)}
</div>
