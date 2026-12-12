<!-- A page header over a column of SettingsSection cards. -->
<script lang="ts" module>
  import type { Child } from "../types.ts";
  import type { Block } from "./types.ts";

  export type SettingsPageProps = Block & {
    /** Links to the sections by id, shown beside them on wide screens. */
    nav?: { label: Child; href: string }[];
  };
</script>

<script lang="ts">
  import PageHeader from "../layout/PageHeader.svelte";
  import Content from "../shared/Content.svelte";

  let { class: cls, title, description, nav, children, ...rest }: SettingsPageProps = $props();
</script>

<div {...rest} class={["settings", cls]}>
  <PageHeader {title} {description} />
  {#if nav?.length}
    <nav class="settings-nav" aria-label="Settings">
      {#each nav as link (link.href)}<a href={link.href}><Content value={link.label} /></a>{/each}
    </nav>
  {/if}
  <div class="settings-sections">{@render children?.()}</div>
</div>
