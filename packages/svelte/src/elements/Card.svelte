<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<article {...rest} data-slot="card">{@render children?.()}</article>
