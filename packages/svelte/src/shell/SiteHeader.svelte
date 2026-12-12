<!-- The marketing header, first inside Site. -->
<script lang="ts">
  import Content from "../shared/Content.svelte";
  import type { Attrs, Child } from "../types.ts";
  import MenuButton from "./MenuButton.svelte";
  import { useShell } from "./use-shell.svelte.ts";

  let {
    class: cls,
    logo,
    links,
    actions,
    ...rest
  }: Attrs & {
    logo: Child;
    /** The page links: `<li><a>` items. They fold behind the menu button
     * below 48rem. */
    links?: Child;
    actions?: Child;
  } = $props();

  useShell();
</script>

<header {...rest} class={["site-header", cls]}>
  <Content value={logo} />
  {#if links}<ul class="site-links"><Content value={links} /></ul>{/if}
  {#if actions}<div class="site-actions"><Content value={actions} /></div>{/if}
  {#if links}<MenuButton class="site-menu" />{/if}
</header>
