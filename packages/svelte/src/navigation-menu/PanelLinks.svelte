<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import NavigationMenuLink from "./NavigationMenuLink.svelte";
  import type { NavigationLink } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  const props: { links: NavigationLink[]; labelledby?: string } = $props();
</script>

<ul aria-labelledby={props.labelledby}>
  {#each props.links as link (link)}<li>
      <NavigationMenuLink
        href={link.href}
        current={link.current}
        icon={link.icon}
        description={link.description}
        ><span>{@render draw(link.label)}</span></NavigationMenuLink
      >
    </li>{/each}
</ul>
