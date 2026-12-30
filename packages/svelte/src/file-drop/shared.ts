import { FileInput } from "@ui-sdk/svelte/file-input";
import type { ComponentProps } from "svelte";

import type { Without, Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/file-drop.tsx. Change that file and run `bun run svelte`.
import type { FrameProps } from "../field.ts";

export type FileDropProps = FrameProps &
  Without<
    ComponentProps<typeof FileInput>,
    "name" | "disabled" | "class" | "children"
  > & {
    /** The zone's first line. */
    title?: Content;
    /** The zone's second line, such as accepted types and size. */
    hint?: Content;
    /** The browse button's text. */
    trigger?: Content;
  };
