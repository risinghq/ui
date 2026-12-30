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
} from "@ui-sdk/vue/file-input";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";
import { splitFrame, type FrameProps } from "./field.ts";
import { Upload } from "./icons.ts";
import { sdkFrame } from "./sdk-frame.ts";
import { useWords } from "./words.ts";

export type FileDropProps = FrameProps &
  Omit<PropsOf<typeof FileInput>, "name" | "disabled" | "class" | "title"> & {
    /** The zone's first line. */
    title?: Child;
    /** The zone's second line, such as accepted types and size. */
    hint?: Child;
    /** The browse button's text. */
    trigger?: Child;
  };

export const FileDrop = component<FileDropProps>(
  (props) => {
    const { frame: f, control } = splitFrame(props);
    const { title, hint, trigger, ...input } = control;
    return sdkFrame(
      f,
      h(FileInput, { ...input, name: f.name, disabled: f.disabled }, () => [
        h(FileInputDropzone, () => [
          h(Upload),
          h("p", [title ?? useWords().dropFiles]),
          hint ? h("p", [hint]) : null,
          h(FileInputTrigger, () => [trigger ?? useWords().browseFiles]),
        ]),
        h(FileInputList, () => [
          h(FileInputItem, null, {
            default: ({ state }: { state: { file: File } }) => [
              h("span", state.file.name),
              h("span", formatFileSize(state.file.size)),
              h(FileInputItemRemove, {
                "aria-label": useWords().removeFile(state.file.name),
              }),
            ],
          }),
        ]),
      ]),
    );
  },
  ["disabled"],
);
