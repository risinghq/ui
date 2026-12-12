<!-- A column of fields with its buttons in a row at the end. -->
<script lang="ts">
  import type { HTMLFormAttributes } from "svelte/elements";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";

  let {
    actions,
    class: cls,
    children,
    ...rest
  }: HTMLFormAttributes & {
    /** The buttons that end the form, the primary one last. */
    actions?: Child;
  } = $props();
</script>

<form {...rest} class={["form", cls]}>
  {@render children?.()}
  {#if actions}<div class="form-actions"><Content value={actions} /></div>{/if}
</form>
