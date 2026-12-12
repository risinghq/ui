<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<p {...rest} data-slot="card-description">{@render children?.()}</p>
