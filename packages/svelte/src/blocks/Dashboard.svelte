<!-- A page header, a strip of figures, then the page's own content. -->
<script lang="ts" module>
  import type { StatProps } from "../elements/Stat.svelte";
  import type { Child } from "../types.ts";
  import type { Block } from "./types.ts";

  export type DashboardProps = Block & {
    actions?: Child;
    /** The headline figures, in one strip under the header. */
    stats?: StatProps[];
  };
</script>

<script lang="ts">
  import PageHeader from "../layout/PageHeader.svelte";
  import StatRow from "./StatRow.svelte";

  let { class: cls, title, description, actions, stats, children, ...rest }: DashboardProps =
    $props();
</script>

<div {...rest} class={["dashboard", cls]}>
  <PageHeader {title} {description} {actions} />
  {#if stats?.length}<StatRow {stats} />{/if}
  {@render children?.()}
</div>
