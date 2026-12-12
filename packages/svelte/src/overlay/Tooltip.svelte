<!-- A short label shown while the pointer rests on, or focus is on, its
  trigger. The children are the trigger button's label. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Tooltip as Base, TooltipContent, TooltipTrigger } from "@ui-sdk/svelte/tooltip";
  import type { ComponentProps, Snippet } from "svelte";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";
  import { variantOf, type Side, type Variant } from "./framed.ts";

  let {
    open = $bindable(),
    content,
    variant,
    side,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> & {
    /** The text shown on hover and focus. */
    content: Child;
    variant?: Variant;
    side?: Side;
    children?: Snippet;
  } = $props();
</script>

<Base bind:open {...rest}>
  <TooltipTrigger data-variant={variantOf(variant)}>{@render children?.()}</TooltipTrigger>
  <TooltipContent {side}><Content value={content} /></TooltipContent>
</Base>
