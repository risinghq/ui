<script lang="ts">
  import type { Attrs } from "../types.ts";

  let {
    count,
    class: cls,
    children,
    ...rest
  }: Attrs & {
    /** The most columns the row holds; a column drops once each would fall
     * under the --column-min token. */
    count?: 2 | 3 | 4;
  } = $props();
</script>

<div {...rest} class={["columns", cls]} data-columns={count === 2 ? undefined : count}>
  {@render children?.()}
</div>
