<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/file-drop.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { announce } from "@risinghq/ui/announce";
  import {
    takeFiles,
    focusAfterRemoval,
    watchFiles,
    putFiles,
    acceptText,
    formatFileSize,
  } from "@risinghq/ui/files";
  import { onForm } from "@risinghq/ui/held";

  import { draw } from "../Draw.svelte";
  import { FormField, Input } from "../field.ts";
  import { Upload } from "../icons.ts";
  import {
    untrack,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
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
  const base = $props.id();
  const id = () => partProps.id ?? `${base}-files`;
  const first = untrack(() => partProps.defaultValue ?? []);
  const [own, setOwn] = createSignal<File[]>(first);
  const [zone, setZone] = createSignal<HTMLElement>();
  const [input, setInput] = createSignal<HTMLInputElement>();
  const files = () => partProps.value ?? own();

  function change(next: File[]) {
    setOwn(next);
    partProps.onValueChange?.(next);
  }

  function add(added: File[]) {
    const { files: next, refused } = takeFiles(files(), added, {
      accept: partProps.accept,
      maxSize: partProps.maxSize,
      maxFiles: partProps.maxFiles,
      multiple: partProps.multiple,
    });
    const count = added.length - refused.length;
    if (count > 0) {
      change(next);
      announce(words.filesAdded(count));
    }
    if (refused.length > 0) {
      partProps.onReject?.(refused);
      announce(words.filesRefused(refused.length));
    }
  }

  function remove(file: File, button: HTMLElement) {
    focusAfterRemoval(button);
    change(files().filter((held) => held !== file));
    announce(words.fileRemoved(file.name));
  }

  createEffect(zone, (el) =>
    el ? watchFiles(el, { files, onAdd: add }) : undefined,
  );
  createEffect(input, (el) =>
    el ? onForm(el, ["reset"], () => setOwn(first)) : undefined,
  );
  createEffect(
    () => ({ el: input(), held: files() }),
    ({ el, held }) => {
      if (el) putFiles(el, held);
    },
  );
</script>

<FormField {...partProps} id={id()}
  ><div data-slot="file-input">
    <div data-slot="file-input-dropzone" {@attach ref(setZone)}>
      <Upload></Upload>
      <p>
        {#if partProps.title != null}{@render draw(
            partProps.title,
          )}{:else}{words.dropFiles}{/if}
      </p>
      {#if partProps.hint}<p id={`${base}-hint`}>
          {@render draw(partProps.hint)}
        </p>{/if}<Input
        data-slot="file-input-control"
        type="file"
        accept={acceptText(partProps.accept)}
        multiple={partProps.multiple}
        capture={partProps.capture}
        required={partProps.required}
        aria-describedby={partProps.hint ? `${base}-hint` : undefined}
        {@attach ref(setInput)}
      ></Input><label data-slot="file-input-trigger" for={id()}
        >{#if partProps.trigger != null}{@render draw(
            partProps.trigger,
          )}{:else}{words.browseFiles}{/if}</label
      >
    </div>
    {#if files().length > 0}<ul data-slot="file-input-list">
        {#each files() as file (file)}<li data-slot="file-input-item">
            <span>{file.name}</span><span>{formatFileSize(file.size)}</span
            ><button
              data-slot="file-input-item-remove"
              type="button"
              aria-label={words.removeFile(file.name)}
              disabled={partProps.disabled}
              onclick={(event) => remove(file, event.currentTarget)}
            ></button>
          </li>{/each}
      </ul>{/if}
  </div></FormField
>
