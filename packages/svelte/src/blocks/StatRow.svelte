<!-- Figures in one bordered strip, as many per row as fit. -->
<script lang="ts">
  import type { StatProps } from "../elements/Stat.svelte";
  import Stat from "../elements/Stat.svelte";
  import type { Attrs } from "../types.ts";

  let { class: cls, stats, ...rest }: Attrs & { stats: StatProps[] } = $props();
</script>

<div {...rest} class={["stat-row", cls]}>
  {#each stats as stat, i (i)}<Stat {...stat} />{/each}
</div>
