import { engraving } from "@risinghq/ui/engraving";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/engraving.tsx. Change that file and run `bun run svelte`.
import { sceneComponent } from "./index.ts";

/** The engraving scene as a canvas element. */
export const Engraving = sceneComponent(engraving);

export type { EngravingOptions, Solid } from "@risinghq/ui/engraving";
