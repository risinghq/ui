<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<div {...rest} class={["bento", cls]}>{@render children?.()}</div>
