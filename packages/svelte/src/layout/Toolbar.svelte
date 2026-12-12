<script lang="ts">
  import Content from "../shared/Content.svelte";
  import type { Attrs, Child } from "../types.ts";

  let {
    end,
    class: cls,
    children,
    ...rest
  }: Attrs & {
    /** Controls pushed to the far end of the row. */
    end?: Child;
  } = $props();
</script>

<div {...rest} class={["toolbar", cls]}>
  {@render children?.()}
  {#if end}<div class="toolbar-end"><Content value={end} /></div>{/if}
</div>
