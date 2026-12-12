<!-- A heading over a grid of short features, each with an optional icon. -->
<script lang="ts" module>
  import type { Block, Feature } from "./types.ts";

  export type FeaturesProps = Omit<Block, "children"> & { items: Feature[] };
</script>

<script lang="ts">
  import SectionHeader from "../layout/SectionHeader.svelte";
  import Content from "../shared/Content.svelte";

  let { class: cls, title, description, items, ...rest }: FeaturesProps = $props();
</script>

<section {...rest} class={["features", cls]}>
  <div class="page">
    <SectionHeader {title} {description} />
    <ul class="features-grid">
      {#each items as item, i (i)}
        <li class="feature">
          {#if item.icon}<span class="feature-icon" aria-hidden="true"><Content value={item.icon} /></span>{/if}
          <h3><Content value={item.title} /></h3>
          <p><Content value={item.text} /></p>
        </li>
      {/each}
    </ul>
  </div>
</section>
