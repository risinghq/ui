<script lang="ts" module>
  import type { ClassValue } from "svelte/elements";

  import type { Child } from "../types.ts";

  export type ToggleItem = {
    value: string;
    label: Child;
    /** Names a toggle whose label is an icon or a glyph. */
    "aria-label"?: string;
    disabled?: boolean;
  };

  export type ToggleGroupProps = {
    /** Names the group. */
    label: string;
    items: ToggleItem[];
    /** Lets more than one toggle be pressed. */
    multiple?: boolean;
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
    disabled?: boolean;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Toggle, ToggleGroup as Base } from "@ui-sdk/svelte/toggle";

  import Content from "../shared/Content.svelte";

  let { label, items, ...rest }: ToggleGroupProps = $props();
</script>

<Base aria-label={label} {...rest}>
  {#each items as item (item.value)}
    <Toggle value={item.value} aria-label={item["aria-label"]} disabled={item.disabled}>
      <Content value={item.label} />
    </Toggle>
  {/each}
</Base>
