<!-- The marketing footer. Its children are FooterSections. -->
<script lang="ts">
  import Content from "../shared/Content.svelte";
  import type { Attrs, Child } from "../types.ts";

  let {
    class: cls,
    brand,
    bottom,
    children,
    ...rest
  }: Attrs & {
    /** The first column: a logo and a line of copy. */
    brand?: Child;
    /** The last row: copyright, legal links. */
    bottom?: Child;
  } = $props();
</script>

<footer {...rest} class={["site-footer", cls]}>
  <div class="footer-columns">
    {#if brand}<div><Content value={brand} /></div>{/if}
    {@render children?.()}
  </div>
  {#if bottom}<div class="footer-bottom"><Content value={bottom} /></div>{/if}
</footer>
