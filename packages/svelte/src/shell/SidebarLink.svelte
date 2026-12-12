<!-- A sidebar entry. Its `label` is also the rail's tooltip; children render
  in its place for richer content. -->
<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";

  let {
    icon,
    current,
    label,
    children,
    ...rest
  }: HTMLAnchorAttributes & {
    /** Shown alone when the sidebar collapses to a rail. */
    icon?: Child;
    current?: boolean;
    label?: string;
  } = $props();
</script>

<li>
  <a aria-current={current ? "page" : undefined} title={label} {...rest}>
    <Content value={icon} />
    {#if children}{@render children()}{:else}{label}{/if}
  </a>
</li>
