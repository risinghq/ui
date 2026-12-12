<!-- A dropdown menu built from data. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Menu as Base,
    MenuContent,
    MenuItems,
    MenuTrigger,
    type MenuData,
  } from "@ui-sdk/svelte/menu";
  import type { ComponentProps } from "svelte";

  import Content from "../shared/Content.svelte";
  import Icon from "../shared/Icon.svelte";
  import type { Child } from "../types.ts";

  let {
    open = $bindable(),
    label,
    items,
    variant,
    ...options
  }: Omit<ComponentProps<typeof Base>, "items" | "children"> & {
    open?: boolean;
    /** The trigger button's label. */
    label: Child;
    /**
     * Items, strings, separators, groups, checkbox items, radio groups and
     * submenus. `onAction` receives a chosen item's value.
     */
    items: MenuData;
    variant?: "primary" | "secondary" | "ghost";
  } = $props();
</script>

<Base bind:open {...options}>
  <MenuTrigger data-variant={variant === "secondary" ? undefined : variant}>
    <Content value={label} /><Icon name="chevron" />
  </MenuTrigger>
  <MenuContent><MenuItems {items} /></MenuContent>
</Base>
