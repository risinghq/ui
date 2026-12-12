<!-- A panel anchored to its trigger; focus leaving it closes it. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Popover as Base,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
  } from "@ui-sdk/svelte/popover";
  import type { ComponentProps } from "svelte";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";
  import Actions from "./Actions.svelte";
  import { variantOf, type Framed, type Side } from "./framed.ts";

  let {
    open = $bindable(),
    trigger,
    variant,
    title,
    description,
    actions,
    side,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> &
    Omit<Framed, "title"> & { title?: Child; side?: Side } = $props();
</script>

<Base bind:open {...rest}>
  <PopoverTrigger data-variant={variantOf(variant)}><Content value={trigger} /></PopoverTrigger>
  <PopoverContent {side}>
    {#if title}<PopoverTitle><Content value={title} /></PopoverTitle>{/if}
    {#if description}<PopoverDescription><Content value={description} /></PopoverDescription>{/if}
    {@render children?.()}
    <Actions value={actions} />
  </PopoverContent>
</Base>
