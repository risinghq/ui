// A labelled @ui-sdk file input with a drop zone and a file list, painted by
// web.css through the theme's components.css. web.css styles the zone's plain
// paragraphs and the item's plain spans, so they carry no data-slot.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "@ui-sdk/solid/file-input";
import { Show, omit, type ComponentProps } from "solid-js";

import { FRAME_KEYS, FormField, type FrameProps } from "./field.tsx";
import { Upload } from "./icons.tsx";

export type FileDropProps = FrameProps &
  Omit<
    ComponentProps<typeof FileInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    /** The zone's first line. */
    title?: JSX.Element;
    /** The zone's second line, such as accepted types and size. */
    hint?: JSX.Element;
    /** The browse button's text. */
    trigger?: JSX.Element;
  };

export function FileDrop(props: FileDropProps) {
  const rest = omit(props, ...FRAME_KEYS, "title", "hint", "trigger");
  return (
    <FormField {...props}>
      <FileInput {...rest} name={props.name} disabled={props.disabled}>
        <FileInputDropzone>
          <Upload />
          <p>{props.title ?? "Drop files here"}</p>
          <Show when={props.hint}>
            <p>{props.hint}</p>
          </Show>
          <FileInputTrigger>{props.trigger ?? "Browse files"}</FileInputTrigger>
        </FileInputDropzone>
        <FileInputList>
          <FileInputItem>
            {(state) => (
              <>
                <span>{state.file.name}</span>
                <span>{formatFileSize(state.file.size)}</span>
                <FileInputItemRemove />
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
    </FormField>
  );
}
