<!-- The marketing frame: a SiteHeader, a <main> that fills the window, and a
  SiteFooter. Set data-context="site" on <html> beside it. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<div {...rest} class={["site", cls]}>{@render children?.()}</div>
