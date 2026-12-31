// A labelled file input with a zone to drop files on and a list of what it
// holds. The input is a native one, so its form submits the files.

import { announce } from "@risinghq/ui/announce";
import {
  acceptText,
  focusAfterRemoval,
  formatFileSize,
  putFiles,
  takeFiles,
  watchFiles,
  type FileRules,
  type RefusedFile,
} from "@risinghq/ui/files";
import { onForm } from "@risinghq/ui/held";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/file-drop.css";
import type { JSX } from "@solidjs/web";
import {
  For,
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  untrack,
  children,
} from "solid-js";

import { FormField, Input, type FrameProps } from "./field.tsx";
import { Upload } from "./icons.tsx";
import { useWords } from "./words.tsx";

export type { RefusedFile } from "@risinghq/ui/files";

export type FileDropProps = FrameProps &
  FileRules & {
    value?: File[];
    defaultValue?: File[];
    onValueChange?: (files: File[]) => void;
    /** Runs with the files that broke a rule, and which one. */
    onReject?: (refused: RefusedFile[]) => void;
    /** The zone's first line. */
    title?: JSX.Element;
    /** The zone's second line, such as accepted types and size. */
    hint?: JSX.Element;
    /** The browse button's text. */
    trigger?: JSX.Element;
    /** Opens a phone's camera: "user" is the front one. */
    capture?: "user" | "environment";
    required?: boolean;
    id?: string;
  };

export function FileDrop(props: FileDropProps) {
  const words = useWords();
  const base = createUniqueId();
  const id = () => props.id ?? `${base}-files`;
  const first = untrack(() => props.defaultValue ?? []);
  const [own, setOwn] = createSignal<File[]>(first);
  const [zone, setZone] = createSignal<HTMLElement>();
  const [input, setInput] = createSignal<HTMLInputElement>();
  const hint = children(() => props.hint);
  const files = () => props.value ?? own();

  function change(next: File[]) {
    setOwn(next);
    props.onValueChange?.(next);
  }

  function add(added: File[]) {
    const { files: next, refused } = takeFiles(files(), added, {
      accept: props.accept,
      maxSize: props.maxSize,
      maxFiles: props.maxFiles,
      multiple: props.multiple,
    });
    const count = added.length - refused.length;
    if (count > 0) {
      change(next);
      announce(words.filesAdded(count));
    }
    if (refused.length > 0) {
      props.onReject?.(refused);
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

  return (
    <FormField {...props} id={id()}>
      <div data-slot="file-input">
        <div data-slot="file-input-dropzone" ref={setZone}>
          <Upload />
          <p>{props.title ?? words.dropFiles}</p>
          <Show when={hint()}>
            <p id={`${base}-hint`}>{hint()}</p>
          </Show>
          <Input
            data-slot="file-input-control"
            type="file"
            accept={acceptText(props.accept)}
            multiple={props.multiple}
            capture={props.capture}
            required={props.required}
            aria-describedby={hint() ? `${base}-hint` : undefined}
            ref={setInput}
          />
          <label data-slot="file-input-trigger" for={id()}>
            {props.trigger ?? words.browseFiles}
          </label>
        </div>
        <Show when={files().length > 0}>
          <ul data-slot="file-input-list">
            <For each={files()}>
              {(file) => (
                <li data-slot="file-input-item">
                  <span>{file.name}</span>
                  <span>{formatFileSize(file.size)}</span>
                  <button
                    data-slot="file-input-item-remove"
                    type="button"
                    aria-label={words.removeFile(file.name)}
                    disabled={props.disabled}
                    onClick={(event) => remove(file, event.currentTarget)}
                  />
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </FormField>
  );
}
