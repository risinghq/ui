<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Figures in one bordered strip, as many per row as fit.
-->
<script lang="ts">
  import { Stat, type StatProps } from "../elements.ts";
  import { omit } from "../part.svelte.ts";
  import type { Attrs } from "./shared.ts";

  const props: Attrs<HTMLDivElement> & { stats: StatProps[] } = $props();

  const rest = omit(props, "class", "stats");
</script>

<div {...omit(rest, "children")} data-slot="stat-row" class={props.class}>
  {#each props.stats as stat (stat)}<Stat {...stat}></Stat>{/each}
</div>
