<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Tiles that share their borders, in one column on a narrow page.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { FeatureGridProps } from "./shared.ts";

  const props: FeatureGridProps = $props();

  const rest = omit(props, "columns", "children");
</script>

<div {...rest} data-slot="feature-grid" data-columns={props.columns ?? 2}>
  <div data-slot="feature-tiles">{@render draw(props.children)}</div>
</div>
