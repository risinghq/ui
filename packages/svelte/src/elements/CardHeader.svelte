<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<header {...rest} data-slot="card-header">{@render children?.()}</header>
