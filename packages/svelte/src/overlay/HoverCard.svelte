<!-- A link whose target is previewed while the pointer rests on it. The
  children are the preview. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    HoverCard as Base,
    HoverCardContent,
    HoverCardTrigger,
  } from "@ui-sdk/svelte/hover-card";
  import type { ComponentProps, Snippet } from "svelte";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";
  import type { Side } from "./framed.ts";

  let {
    open = $bindable(),
    trigger,
    href,
    side,
    children,
    ...rest
  }: Omit<ComponentProps<typeof Base>, "children"> & {
    /** The link's text. */
    trigger: Child;
    href: string;
    side?: Side;
    children?: Snippet;
  } = $props();
</script>

<Base bind:open {...rest}>
  <HoverCardTrigger {href}><Content value={trigger} /></HoverCardTrigger>
  <HoverCardContent {side}>{@render children?.()}</HoverCardContent>
</Base>
