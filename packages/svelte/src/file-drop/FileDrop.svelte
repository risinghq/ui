<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/file-drop.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    FileInput,
    FileInputDropzone,
    FileInputTrigger,
    FileInputList,
    FileInputItem,
    formatFileSize,
    FileInputItemRemove,
  } from "@ui-sdk/svelte/file-input";

  import { draw } from "../Draw.svelte";
  import { FRAME_KEYS } from "../field.ts";
  import { Upload } from "../icons.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import type { FileDropProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/file-drop.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: FileDropProps = $props();
  const partProps = withBound<FileDropProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const rest = omit(partProps, ...FRAME_KEYS, "title", "hint", "trigger");
</script>

<SdkField {...partProps}
  ><FileInput {...rest} name={partProps.name} disabled={partProps.disabled}
    ><FileInputDropzone
      ><Upload></Upload>
      <p>
        {#if partProps.title != null}{@render draw(
            partProps.title,
          )}{:else}{words.dropFiles}{/if}
      </p>
      {#if partProps.hint}<p>
          {@render draw(partProps.hint)}
        </p>{/if}<FileInputTrigger
        >{#if partProps.trigger != null}{@render draw(
            partProps.trigger,
          )}{:else}{words.browseFiles}{/if}</FileInputTrigger
      ></FileInputDropzone
    ><FileInputList
      ><FileInputItem
        >{#snippet children(state)}<span>{state.file.name}</span><span
            >{formatFileSize(state.file.size)}</span
          ><FileInputItemRemove aria-label={words.removeFile(state.file.name)}
          ></FileInputItemRemove>{/snippet}</FileInputItem
      ></FileInputList
    ></FileInput
  ></SdkField
>
