<!-- A sunken strip across the bottom of the card, for actions or a summary. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { children, ...rest }: Attrs = $props();
</script>

<footer {...rest} data-slot="card-footer">{@render children?.()}</footer>
