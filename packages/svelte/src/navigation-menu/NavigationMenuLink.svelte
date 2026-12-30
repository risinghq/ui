<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { NavigationMenuLink as BaseLink } from "@ui-sdk/svelte/navigation-menu";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import Icon from "./Icon.svelte";
  import type { NavigationMenuLinkProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  const props: NavigationMenuLinkProps = $props();

  const rest = omit(props, "icon", "description", "children");
  const description = () => props.description;
</script>

<BaseLink {...rest}
  ><Icon icon={props.icon}></Icon>{@render draw(
    props.children,
  )}{#if description()}<span data-slot="navigation-menu-description"
      >{@render draw(description())}</span
    >{/if}</BaseLink
>
