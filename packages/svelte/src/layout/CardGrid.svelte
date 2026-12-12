<!-- Cards whose title, body and footer rows line up across each grid row. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<div {...rest} class={["card-grid", cls]}>{@render children?.()}</div>
