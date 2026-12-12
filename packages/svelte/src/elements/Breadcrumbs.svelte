<!-- The trail to the current page; the last crumb is the current one. -->
<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type Crumb = { label: Child; href: string };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { items, ...rest }: Omit<Attrs, "children"> & { items: readonly Crumb[] } = $props();
</script>

<nav aria-label="Breadcrumb" {...rest} data-slot="breadcrumbs">
  <ol>
    {#each items as item, i (item.href)}
      <li>
        <a href={item.href} aria-current={i === items.length - 1 ? "page" : undefined}>
          <Content value={item.label} />
        </a>
      </li>
    {/each}
  </ol>
</nav>
