<script lang="ts" module>
  import type { Child } from "../types.ts";

  export type TabItem = { value: string; label: Child; content: Child };

  export type TabsProps = {
    items: TabItem[];
    /** Names the tab list for assistive technology. */
    label: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string | null) => void;
    orientation?: "horizontal" | "vertical";
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Tabs as Base, TabsList, TabsPanel, TabsTab } from "@ui-sdk/svelte/tabs";

  import Content from "../shared/Content.svelte";

  let { items, label, defaultValue, ...rest }: TabsProps = $props();
</script>

<Base {...rest} defaultValue={defaultValue ?? items[0]?.value}>
  <TabsList aria-label={label}>
    {#each items as item (item.value)}
      <TabsTab value={item.value}><Content value={item.label} /></TabsTab>
    {/each}
  </TabsList>
  {#each items as item (item.value)}
    <TabsPanel value={item.value}><Content value={item.content} /></TabsPanel>
  {/each}
</Base>
