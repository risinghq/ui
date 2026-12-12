<!-- Main content beside its last child, an <aside>; the pair stacks when the main column runs short. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<div {...rest} class={["split", cls]}>{@render children?.()}</div>
