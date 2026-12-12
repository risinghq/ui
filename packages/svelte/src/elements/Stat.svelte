<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type StatProps = Omit<Attrs, "children"> & {
    label: Child;
    value: Child;
    delta?: Child;
    /** Colours the delta: up is success, down is danger. */
    trend?: "up" | "down";
  };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { label, value, delta, trend, ...rest }: StatProps = $props();
</script>

<div {...rest} data-slot="stat">
  <p data-slot="stat-label"><Content value={label} /></p>
  <p data-slot="stat-value"><Content value={value} /></p>
  {#if delta}
    <p data-slot="stat-delta" data-trend={trend}><Content value={delta} /></p>
  {/if}
</div>
