<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { NavigationMenuTrigger as BaseTrigger } from "@ui-sdk/svelte/navigation-menu";

  import { draw } from "../Draw.svelte";
  import { Chevron } from "../icons.ts";
  import { omit } from "../part.ts";
  import Icon from "./Icon.svelte";
  import type { NavigationMenuTriggerProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/navigation-menu.css";

  const props: NavigationMenuTriggerProps = $props();

  const rest = omit(props, "icon", "children");
  const icon = () => props.icon;
</script>

{#snippet view()}<Chevron></Chevron>{/snippet}<BaseTrigger {...rest}
  >{@render draw(props.children)}<Icon
    icon={icon() === undefined ? view : icon()}
  ></Icon></BaseTrigger
>
