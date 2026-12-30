<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Sidebar, SidebarSection, SidebarLink } from "../shell.ts";
  import type { DocsGroup } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { groups: DocsGroup[]; current: string } = $props();
</script>

<Sidebar aria-label="Contents"
  >{#each props.groups as group (group)}<SidebarSection title={group.title}
      >{#each group.pages as page (page)}<SidebarLink
          href={page.href}
          current={page.href === props.current}>{page.title}</SidebarLink
        >{/each}</SidebarSection
    >{/each}</Sidebar
>
