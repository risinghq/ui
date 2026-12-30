<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The marketing footer. Its children are FooterSections.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import type { SiteFooterProps } from "./shared.ts";

  const props: SiteFooterProps = $props();

  const rest = omit(props, "class", "brand", "bottom", "children");
</script>

<footer {...rest} class={["site-footer", props.class]}>
  <div class="footer-columns">
    {#if props.brand}<div>{@render draw(props.brand)}</div>{/if}{@render draw(
      props.children,
    )}
  </div>
  {#if props.bottom}<div class="footer-bottom">
      {@render draw(props.bottom)}
    </div>{/if}
</footer>
