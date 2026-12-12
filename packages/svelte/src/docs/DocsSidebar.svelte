<script lang="ts">
  import Sidebar from "../shell/Sidebar.svelte";
  import SidebarLink from "../shell/SidebarLink.svelte";
  import SidebarSection from "../shell/SidebarSection.svelte";
  import type { DocsGroup } from "./types.ts";

  let { groups, current }: { groups: DocsGroup[]; current: string } = $props();
</script>

<Sidebar aria-label="Contents">
  {#each groups as group (group.title)}
    <SidebarSection title={group.title}>
      {#each group.pages as page (page.href)}
        <SidebarLink href={page.href} current={page.href === current} label={page.title} />
      {/each}
    </SidebarSection>
  {/each}
</Sidebar>
