<!-- A label, a control, a description and its errors, tied together. The
  control is the children. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    type ValidityKey,
  } from "@ui-sdk/svelte/field";
  import type { Snippet } from "svelte";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";
  import type { FrameProps } from "./frame.ts";

  let {
    label,
    description,
    error,
    messages,
    name,
    disabled,
    class: cls,
    children,
  }: FrameProps & { children?: Snippet } = $props();

  const entries = $derived(Object.entries(messages ?? {}) as [ValidityKey, Child][]);
</script>

<Field {name} {disabled} invalid={error ? true : undefined} class={cls}>
  {#if label}<FieldLabel><Content value={label} /></FieldLabel>{/if}
  {@render children?.()}
  {#if description}
    <FieldDescription><Content value={description} /></FieldDescription>
  {/if}
  {#if error}<FieldError match={true}><Content value={error} /></FieldError>{/if}
  {#each entries as [key, message] (key)}
    <FieldError match={key}><Content value={message} /></FieldError>
  {/each}
</Field>
