<script lang="ts">
  import { Input } from "@ui-sdk/svelte/input";
  import type { ComponentProps } from "svelte";

  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    ...props
  }: FrameProps & ComponentProps<typeof Input> = $props();

  const parts = $derived(splitFrame(props));
</script>

<FormField {...parts.frame}><Input bind:value {...parts.control} /></FormField>
