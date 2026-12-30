import type { FileRules, RefusedFile } from "@risinghq/ui/files";

import type { Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/file-drop.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type FileDropProps = FrameProps &
  FileRules & {
    value?: File[];
    defaultValue?: File[];
    onValueChange?: (files: File[]) => void;
    /** Runs with the files that broke a rule, and which one. */
    onReject?: (refused: RefusedFile[]) => void;
    /** The zone's first line. */
    title?: Content;
    /** The zone's second line, such as accepted types and size. */
    hint?: Content;
    /** The browse button's text. */
    trigger?: Content;
    /** Opens a phone's camera: "user" is the front one. */
    capture?: "user" | "environment";
    required?: boolean;
    id?: string;
  };
