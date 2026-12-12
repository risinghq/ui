<!-- The title block shared by PageHeader and SectionHeader. -->
<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type HeaderProps = Omit<Attrs, "title"> & {
    title: Child;
    description?: Child;
    /** Buttons or links; they wrap under the title when the row is short. */
    actions?: Child;
  };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let {
    title,
    description,
    actions,
    heading,
    divided,
    class: cls,
    ...rest
  }: HeaderProps & { heading: "h1" | "h2"; divided?: boolean } = $props();
</script>

<header {...rest} class={cls} data-divided={divided ? "" : undefined}>
  <div>
    <svelte:element this={heading}><Content value={title} /></svelte:element>
    {#if description}<p><Content value={description} /></p>{/if}
  </div>
  {#if actions}<div><Content value={actions} /></div>{/if}
</header>
