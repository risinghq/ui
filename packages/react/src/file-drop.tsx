// A labelled @ui-sdk file input with a drop zone and a file list, painted by
// web.css through the theme's sheets. web.css styles the zone's plain
// paragraphs and the item's plain spans, so they carry no data-slot.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/file-drop.css";
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "@ui-sdk/react/file-input";
import type { ComponentProps, ReactNode } from "react";

import type { FrameProps } from "./field.tsx";
import { Upload } from "./icons.tsx";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

export type FileDropProps = FrameProps &
  Omit<
    ComponentProps<typeof FileInput>,
    "name" | "disabled" | "className" | "children" | "title"
  > & {
    /** The zone's first line. */
    title?: ReactNode;
    /** The zone's second line, such as accepted types and size. */
    hint?: ReactNode;
    /** The browse button's text. */
    trigger?: ReactNode;
  };

export function FileDrop({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  title,
  hint,
  trigger,
  ...input
}: FileDropProps) {
  const words = useWords();
  return (
    <SdkField
      {...{ label, description, error, messages, name, disabled, className }}
    >
      <FileInput {...input} name={name} disabled={disabled}>
        <FileInputDropzone>
          <Upload />
          <p>{title ?? words.dropFiles}</p>
          {hint ? <p>{hint}</p> : null}
          <FileInputTrigger>{trigger ?? words.browseFiles}</FileInputTrigger>
        </FileInputDropzone>
        <FileInputList>
          <FileInputItem>
            {(state) => (
              <>
                <span>{state.file.name}</span>
                <span>{formatFileSize(state.file.size)}</span>
                <FileInputItemRemove
                  aria-label={words.removeFile(state.file.name)}
                />
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
    </SdkField>
  );
}
