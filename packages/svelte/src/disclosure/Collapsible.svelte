<script lang="ts" module>
  import type { Snippet } from "svelte";

  import type { Child } from "../types.ts";

  export type CollapsibleProps = {
    title: Child;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: Snippet;
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Collapsible as Base,
    CollapsiblePanel,
    CollapsibleTrigger,
  } from "@ui-sdk/svelte/collapsible";

  import Content from "../shared/Content.svelte";

  let { title, open = $bindable(), children, ...rest }: CollapsibleProps = $props();
</script>

<Base bind:open {...rest}>
  <CollapsibleTrigger><Content value={title} /></CollapsibleTrigger>
  <CollapsiblePanel>{@render children?.()}</CollapsiblePanel>
</Base>
