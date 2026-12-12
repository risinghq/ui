<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<nav aria-label="Main" {...rest} class={["app-sidebar", cls]}>{@render children?.()}</nav>
