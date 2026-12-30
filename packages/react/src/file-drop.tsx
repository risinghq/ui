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
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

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
    title?: ReactNode;
    /** The zone's second line, such as accepted types and size. */
    hint?: ReactNode;
    /** The browse button's text. */
    trigger?: ReactNode;
    /** Opens a phone's camera: "user" is the front one. */
    capture?: "user" | "environment";
    required?: boolean;
    id?: string;
  };

const NO_FILES: File[] = [];

export function FileDrop({
  value,
  defaultValue = NO_FILES,
  onValueChange,
  onReject,
  accept,
  maxSize,
  maxFiles,
  multiple,
  title,
  hint,
  trigger,
  capture,
  required,
  id,
  ...frame
}: FileDropProps) {
  const words = useWords();
  const base = useId();
  const controlId = id ?? `${base}-files`;
  const zone = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [first] = useState(defaultValue);
  const [own, setOwn] = useState(first);
  const files = value ?? own;

  function change(next: File[]) {
    setOwn(next);
    onValueChange?.(next);
  }

  function add(added: File[]) {
    const rules = { accept, maxSize, maxFiles, multiple };
    const { files: next, refused } = takeFiles(files, added, rules);
    const count = added.length - refused.length;
    if (count > 0) {
      change(next);
      announce(words.filesAdded(count));
    }
    if (refused.length > 0) {
      onReject?.(refused);
      announce(words.filesRefused(refused.length));
    }
  }

  function remove(file: File, button: HTMLElement) {
    focusAfterRemoval(button);
    change(files.filter((held) => held !== file));
    announce(words.fileRemoved(file.name));
  }

  const latest = useRef({ files, add });
  useEffect(() => {
    latest.current = { files, add };
  });
  useEffect(
    () =>
      watchFiles(zone.current!, {
        files: () => latest.current.files,
        onAdd: (added) => latest.current.add(added),
      }),
    [],
  );
  useEffect(
    () => onForm(input.current!, ["reset"], () => setOwn(first)),
    [first],
  );
  useEffect(() => putFiles(input.current!, files), [files]);

  return (
    <FormField {...frame} id={controlId}>
      <div data-slot="file-input">
        <div data-slot="file-input-dropzone" ref={zone}>
          <Upload />
          <p>{title ?? words.dropFiles}</p>
          {hint ? <p id={`${base}-hint`}>{hint}</p> : null}
          <Input
            data-slot="file-input-control"
            type="file"
            accept={acceptText(accept)}
            multiple={multiple}
            capture={capture}
            required={required}
            aria-describedby={hint ? `${base}-hint` : undefined}
            ref={input}
          />
          <label data-slot="file-input-trigger" htmlFor={controlId}>
            {trigger ?? words.browseFiles}
          </label>
        </div>
        {files.length > 0 ? (
          <ul data-slot="file-input-list">
            {files.map((file, index) => (
              <li
                data-slot="file-input-item"
                // oxlint-disable-next-line react/no-array-index-key -- one file may be picked twice
                key={`${file.name}-${file.lastModified}-${index}`}
              >
                <span>{file.name}</span>
                <span>{formatFileSize(file.size)}</span>
                <button
                  data-slot="file-input-item-remove"
                  type="button"
                  aria-label={words.removeFile(file.name)}
                  disabled={frame.disabled}
                  onClick={(event) => remove(file, event.currentTarget)}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </FormField>
  );
}
