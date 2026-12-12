<script lang="ts" module>
  import type { Child } from "../types.ts";

  export type AccordionItemData = { value: string; title: Child; content: Child };

  export type AccordionProps = {
    items: AccordionItemData[];
    /** Lets more than one item stay open. */
    multiple?: boolean;
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Accordion as Base,
    AccordionHeader,
    AccordionItem,
    AccordionPanel,
    AccordionTrigger,
  } from "@ui-sdk/svelte/accordion";

  import Content from "../shared/Content.svelte";

  let { items, ...rest }: AccordionProps = $props();
</script>

<Base {...rest}>
  {#each items as item (item.value)}
    <AccordionItem value={item.value}>
      <AccordionHeader>
        <AccordionTrigger><Content value={item.title} /></AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel><Content value={item.content} /></AccordionPanel>
    </AccordionItem>
  {/each}
</Base>
