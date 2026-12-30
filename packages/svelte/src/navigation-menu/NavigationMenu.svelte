<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    NavigationMenu as NavigationMenuRoot,
    NavigationMenuList,
    NavigationMenuItem,
    NavigationMenuContent,
    NavigationMenuViewport,
  } from "@ui-sdk/svelte/navigation-menu";

  import { draw } from "../Draw.svelte";
  import { omit, withBound } from "../part.ts";
  import NavigationMenuLink from "./NavigationMenuLink.svelte";
  import NavigationMenuTrigger from "./NavigationMenuTrigger.svelte";
  import PanelGroup from "./PanelGroup.svelte";
  import PanelLinks from "./PanelLinks.svelte";
  import type { NavigationMenuProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: NavigationMenuProps = $props();
  const partProps = withBound<NavigationMenuProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const options = omit(partProps, "label", "items", "icon", "sideOffset");
</script>

{#snippet view(root: Record<string, any>)}<div
    {...root}
  ></div>{/snippet}<NavigationMenuRoot
  aria-label={partProps.label}
  render={partProps.label === undefined ? view : undefined}
  {...options}
  ><NavigationMenuList
    >{#each partProps.items as item (item)}{#if !("href" in item)}<NavigationMenuItem
          value={item.value}
          ><NavigationMenuTrigger icon={partProps.icon}
            >{@render draw(item.label)}</NavigationMenuTrigger
          ><NavigationMenuContent hiddenUntilFound
            >{#if item.groups}{#each item.groups as group (group)}<PanelGroup
                  {...group}
                ></PanelGroup>{/each}{:else}<PanelLinks links={item.links}
              ></PanelLinks>{/if}</NavigationMenuContent
          ></NavigationMenuItem
        >{:else}<NavigationMenuItem
          ><NavigationMenuLink
            href={item.href}
            current={item.current}
            icon={item.icon}>{@render draw(item.label)}</NavigationMenuLink
          ></NavigationMenuItem
        >{/if}{/each}</NavigationMenuList
  ><NavigationMenuViewport sideOffset={partProps.sideOffset ?? 8}
  ></NavigationMenuViewport></NavigationMenuRoot
>
