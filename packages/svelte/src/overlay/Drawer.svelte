<!-- A sheet that slides in from an edge, with a title, a body and actions. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Drawer as Base,
    DrawerBackdrop,
    DrawerContent,
    DrawerDescription,
    DrawerTitle,
    DrawerTrigger,
  } from "@ui-sdk/svelte/drawer";
  import type { ComponentProps } from "svelte";

  import Content from "../shared/Content.svelte";
  import Actions from "./Actions.svelte";
  import { variantOf, type Framed } from "./framed.ts";

  let {
    open = $bindable(),
    trigger,
    variant,
    title,
    description,
    actions,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> & Framed = $props();
</script>

<Base bind:open {...rest}>
  <DrawerTrigger data-variant={variantOf(variant)}><Content value={trigger} /></DrawerTrigger>
  <DrawerBackdrop />
  <DrawerContent>
    <DrawerTitle><Content value={title} /></DrawerTitle>
    {#if description}<DrawerDescription><Content value={description} /></DrawerDescription>{/if}
    {@render children?.()}
    <Actions value={actions} />
  </DrawerContent>
</Base>
