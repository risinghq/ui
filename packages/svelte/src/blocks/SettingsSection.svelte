<!-- One setting as a form card: title, fields, then a hint and its save. -->
<script lang="ts" module>
  import type { HTMLFormAttributes } from "svelte/elements";

  import type { Child } from "../types.ts";

  export type SettingsSectionProps = Omit<HTMLFormAttributes, "title" | "action"> & {
    title: Child;
    description?: Child;
    /** A line at the start of the footer, such as a limit or a docs link. */
    hint?: Child;
    /** The footer's end, usually the save button. */
    action?: Child;
  };
</script>

<script lang="ts">
  import CardContent from "../elements/CardContent.svelte";
  import CardDescription from "../elements/CardDescription.svelte";
  import CardFooter from "../elements/CardFooter.svelte";
  import CardHeader from "../elements/CardHeader.svelte";
  import CardTitle from "../elements/CardTitle.svelte";
  import Content from "../shared/Content.svelte";

  let {
    class: cls,
    title,
    description,
    hint,
    action,
    children,
    ...rest
  }: SettingsSectionProps = $props();
</script>

<form {...rest} data-slot="card" class={["settings-section", cls]}>
  <CardHeader>
    <CardTitle level={2}><Content value={title} /></CardTitle>
    {#if description}<CardDescription><Content value={description} /></CardDescription>{/if}
  </CardHeader>
  <CardContent>{@render children?.()}</CardContent>
  {#if hint || action}
    <CardFooter>
      <p class="settings-hint"><Content value={hint} /></p>
      <Content value={action} />
    </CardFooter>
  {/if}
</form>
