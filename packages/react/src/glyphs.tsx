import { glyphs } from "@risinghq/ui/glyphs";

import { sceneComponent } from "./index.tsx";

export type { Field, FieldName, GlyphsOptions } from "@risinghq/ui/glyphs";

/** The glyphs scene as a canvas element. */
export const Glyphs = sceneComponent(glyphs);
