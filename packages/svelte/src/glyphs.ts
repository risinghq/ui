import { glyphs } from "@risinghq/ui/glyphs";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/glyphs.tsx. Change that file and run `bun run svelte`.
import { sceneComponent } from "./index.ts";

/** The glyphs scene as a canvas element. */
export const Glyphs = sceneComponent(glyphs);

export type { Field, FieldName, GlyphsOptions } from "@risinghq/ui/glyphs";
