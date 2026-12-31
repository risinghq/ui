// Written by scripts/vue-from-solid.ts from packages/solid/src/file-drop.tsx.
// Change that file and run `bun run vue`.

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
import { useId } from "vue";

import type { Child } from "./component.ts";
import { FormField, Input, type FrameProps } from "./field.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/file-drop.css";

import { Upload } from "./icons.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";
import { useWords } from "./words.ts";

export type { RefusedFile } from "@risinghq/ui/files";

export type FileDropProps = FrameProps &
  FileRules & {
    value?: File[];
    defaultValue?: File[];
    onValueChange?: (files: File[]) => void;
    /** Runs with the files that broke a rule, and which one. */
    onReject?: (refused: RefusedFile[]) => void;
    /** The zone's first line. */
    title?: Child;
    /** The zone's second line, such as accepted types and size. */
    hint?: Child;
    /** The browse button's text. */
    trigger?: Child;
    /** Opens a phone's camera: "user" is the front one. */
    capture?: "user" | "environment";
    required?: boolean;
    id?: string;
  };

export const FileDrop = part<FileDropProps>(
  "FileDrop",
  {
    props: [
      "value",
      "defaultValue",
      "onValueChange",
      "onReject",
      "title",
      "hint",
      "trigger",
      "capture",
      "id",
      "accept",
      "maxSize",
      "maxFiles",
      "multiple",
      "disabled",
    ],
    booleans: ["required"],
  },
  (props) => {
    const words = useWords();
    const base = useId();
    const id = () => props.id ?? `${base}-files`;
    const first = (() => props.defaultValue ?? [])();
    const [own, setOwn] = createSignal<File[]>(first);
    const [zone, setZone] = createSignal<HTMLElement>();
    const [input, setInput] = createSignal<HTMLInputElement>();
    const hint = () => props.hint;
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

    return () =>
      h(FormField, { ...omit(props), id: id() }, () => [
        h("div", { "data-slot": "file-input" }, [
          h(
            "div",
            { "data-slot": "file-input-dropzone", ref: elementRef(setZone) },
            [
              h(Upload),
              h("p", null, [props.title ?? words.dropFiles]),
              hint() ? h("p", { id: `${base}-hint` }, [hint()]) : null,
              h(Input, {
                "data-slot": "file-input-control",
                type: "file",
                accept: acceptText(props.accept),
                multiple: props.multiple,
                capture: props.capture,
                required: props.required,
                "aria-describedby": hint() ? `${base}-hint` : undefined,
                ref: elementRef(setInput),
              }),
              h("label", { "data-slot": "file-input-trigger", for: id() }, [
                props.trigger ?? words.browseFiles,
              ]),
            ],
          ),
          files().length > 0
            ? h("ul", { "data-slot": "file-input-list" }, [
                files().map((file) =>
                  h("li", { "data-slot": "file-input-item" }, [
                    h("span", null, [file.name]),
                    h("span", null, [formatFileSize(file.size)]),
                    h("button", {
                      "data-slot": "file-input-item-remove",
                      type: "button",
                      "aria-label": words.removeFile(file.name),
                      disabled: props.disabled,
                      onClick: (event) =>
                        remove(file, event.currentTarget as HTMLButtonElement),
                    }),
                  ]),
                ),
              ])
            : null,
        ]),
      ]);
  },
);
