<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { label = "Loading", ...rest }: Attrs & { label?: string } = $props();
</script>

<span role="status" aria-label={label} {...rest} data-slot="spinner"></span>
