<!-- A labelled file input with a drop zone and a file list. web.css styles the
  zone's plain paragraphs and the item's plain spans, so they carry no
  data-slot. -->
<script lang="ts">
  import {
    FileInput,
    FileInputDropzone,
    FileInputItem,
    FileInputItemRemove,
    FileInputList,
    FileInputTrigger,
    formatFileSize,
  } from "@ui-sdk/svelte/file-input";
  import type { ComponentProps } from "svelte";

  import Content from "../shared/Content.svelte";
  import Icon from "../shared/Icon.svelte";
  import type { Child } from "../types.ts";
  import FormField from "./FormField.svelte";
  import { splitFrame, type FrameProps } from "./frame.ts";

  let {
    value = $bindable(),
    title = "Drop files here",
    hint,
    trigger = "Browse files",
    ...props
  }: FrameProps &
    Omit<ComponentProps<typeof FileInput>, "title"> & {
      value?: File[];
      /** The zone's first line. */
      title?: Child;
      /** The zone's second line, such as accepted types and size. */
      hint?: Child;
      /** The browse button's text. */
      trigger?: Child;
    } = $props();

  const parts = $derived(splitFrame(props));
</script>

<FormField {...parts.frame}>
  <FileInput bind:value {...parts.control} name={parts.frame.name} disabled={parts.frame.disabled}>
    <FileInputDropzone>
      <Icon name="upload" />
      <p><Content value={title} /></p>
      {#if hint}<p><Content value={hint} /></p>{/if}
      <FileInputTrigger><Content value={trigger} /></FileInputTrigger>
    </FileInputDropzone>
    <FileInputList>
      <FileInputItem>
        {#snippet children(state)}
          <span>{state.file.name}</span>
          <span>{formatFileSize(state.file.size)}</span>
          <FileInputItemRemove />
        {/snippet}
      </FileInputItem>
    </FileInputList>
  </FileInput>
</FormField>
