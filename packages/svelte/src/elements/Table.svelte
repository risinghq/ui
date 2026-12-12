<!-- A table that scrolls sideways inside its own box when the page is narrow.
  A cell with data-align="end" right-aligns, for numbers. -->
<script lang="ts">
  import type { HTMLTableAttributes } from "svelte/elements";

  let { children, ...rest }: HTMLTableAttributes = $props();
</script>

<div data-slot="table-container">
  <table {...rest} data-slot="table">{@render children?.()}</table>
</div>
