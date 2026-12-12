<!-- One line of placeholder; size it with style or a class. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let props: Attrs = $props();
</script>

<span aria-hidden="true" {...props} data-slot="skeleton"></span>
