import { ascii } from "@risinghq/ui/ascii";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/ascii.tsx. Change that file and run `bun run svelte`.
import { sceneComponent } from "./index.ts";

/** The ascii scene as a canvas element. */
export const Ascii = sceneComponent(ascii);

export type {
  AsciiOptions,
  AsciiStage,
  AsciiSource,
  AsciiFrame,
} from "@risinghq/ui/ascii";
