<!-- The page-wide bar above an AppShell in the page frame. It leads with the
  menu button that opens the sidebar on narrow screens. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";
  import MenuButton from "./MenuButton.svelte";

  let { class: cls, children, ...rest }: Attrs = $props();
</script>

<header {...rest} class={["app-header", cls]}>
  <MenuButton class="app-menu" />
  {@render children?.()}
</header>
