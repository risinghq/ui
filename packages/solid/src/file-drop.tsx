// A labelled @ui-sdk file input with a drop zone and a file list, painted by
// web.css through the theme's sheets. web.css styles the zone's plain
// paragraphs and the item's plain spans, so they carry no data-slot.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/file-drop.css";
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

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
import { Upload } from "./icons.tsx";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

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
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS, "title", "hint", "trigger");
  return (
    <SdkField {...props}>
      <FileInput {...rest} name={props.name} disabled={props.disabled}>
        <FileInputDropzone>
          <Upload />
          <p>{props.title ?? words.dropFiles}</p>
          <Show when={props.hint}>
            <p>{props.hint}</p>
          </Show>
          <FileInputTrigger>
            {props.trigger ?? words.browseFiles}
          </FileInputTrigger>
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
