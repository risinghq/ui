<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The marketing footer. Its children are FooterSections.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { SiteFooterProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: SiteFooterProps = $props();

  const rest = omit(props, "class", "brand", "bottom", "children");
</script>

<footer {...rest} class={["ui-site-footer", props.class]}>
  <div class="ui-footer-columns">
    {#if props.brand}{const brand = $derived(props.brand!)}
      <div>{@render draw(brand)}</div>{/if}{@render draw(props.children)}
  </div>
  {#if props.bottom}{const bottom = $derived(props.bottom!)}
    <div class="ui-footer-bottom">{@render draw(bottom)}</div>{/if}
</footer>
