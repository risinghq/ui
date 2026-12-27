import { engraving } from "@risinghq/ui/engraving";

import { sceneComponent } from "./index.ts";

export type { EngravingOptions, Solid } from "@risinghq/ui/engraving";

/** The engraving scene as a canvas element. */
export const Engraving = sceneComponent(engraving);
