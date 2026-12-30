import { dither } from "@risinghq/ui/dither";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/dither.tsx. Change that file and run `bun run svelte`.
import { sceneComponent } from "./index.ts";

/** The dither scene as a canvas element. */
export const Dither = sceneComponent(dither);

export type {
  DitherOptions,
  DitherPattern,
  DitherStage,
  Source,
  SourceFrame,
} from "@risinghq/ui/dither";
