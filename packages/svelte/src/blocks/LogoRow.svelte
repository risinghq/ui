<!-- Customer or partner logos, muted, in one wrapping row. -->
<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type LogoRowProps = Omit<Attrs, "children"> & {
    /** A line over the logos, such as "Used by". */
    label?: Child;
    /** One entry per logo, each its own list item. */
    logos: Child[];
  };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { class: cls, label, logos, ...rest }: LogoRowProps = $props();
</script>

<section {...rest} class={["logo-row", cls]}>
  <div class="page">
    {#if label}<p class="logo-row-label"><Content value={label} /></p>{/if}
    <ul class="logo-row-items">
      {#each logos as logo, i (i)}<li><Content value={logo} /></li>{/each}
    </ul>
  </div>
</section>
