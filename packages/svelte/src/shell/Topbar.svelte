<!-- The bar pinned to the top of Main. It leads with the menu button, which
  shows only while the sidebar is a sheet. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";
  import MenuButton from "./MenuButton.svelte";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<div {...rest} class={["app-topbar", cls]}>
  <MenuButton class="app-menu" />
  {@render children?.()}
</div>
