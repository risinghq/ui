<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<main {...rest} class={["app-main", cls]}>{@render children?.()}</main>
