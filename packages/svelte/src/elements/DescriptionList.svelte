<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type Description = { term: Child; detail: Child };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { items, ...rest }: Omit<Attrs, "children"> & { items: readonly Description[] } =
    $props();
</script>

<dl {...rest} data-slot="description-list">
  {#each items as item, i (i)}
    <div>
      <dt><Content value={item.term} /></dt>
      <dd><Content value={item.detail} /></dd>
    </div>
  {/each}
</dl>
