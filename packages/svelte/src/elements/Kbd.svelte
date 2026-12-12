<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<kbd {...rest} data-slot="kbd">{@render children?.()}</kbd>
