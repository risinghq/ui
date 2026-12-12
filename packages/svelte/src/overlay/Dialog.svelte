<!-- A modal window with a title, a body, actions and a close button. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Dialog as Base,
    DialogBackdrop,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
  } from "@ui-sdk/svelte/dialog";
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
  <DialogTrigger data-variant={variantOf(variant)}><Content value={trigger} /></DialogTrigger>
  <DialogBackdrop />
  <DialogContent>
    <DialogTitle><Content value={title} /></DialogTitle>
    {#if description}<DialogDescription><Content value={description} /></DialogDescription>{/if}
    {@render children?.()}
    <Actions value={actions} />
    <DialogClose aria-label="Close" />
  </DialogContent>
</Base>
