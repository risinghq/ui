<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<div {...rest} data-slot="card-content">{@render children?.()}</div>
