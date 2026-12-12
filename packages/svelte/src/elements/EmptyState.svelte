<script lang="ts">
  import Content from "../shared/Content.svelte";
  import type { Attrs, Child } from "../types.ts";

  let {
    icon,
    title,
    description,
    actions,
    ...rest
  }: Omit<Attrs, "title" | "children"> & {
    icon?: Child;
    title: Child;
    description?: Child;
    actions?: Child;
  } = $props();
</script>

<div {...rest} data-slot="empty">
  {#if icon}<div data-slot="empty-icon"><Content value={icon} /></div>{/if}
  <h3 data-slot="empty-title"><Content value={title} /></h3>
  {#if description}
    <p data-slot="empty-description"><Content value={description} /></p>
  {/if}
  {#if actions}<div data-slot="empty-actions"><Content value={actions} /></div>{/if}
</div>
