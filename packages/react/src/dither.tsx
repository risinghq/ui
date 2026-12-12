import { dither } from "@risinghq/ui/dither";

import { sceneComponent } from "./index.tsx";

export type {
  DitherOptions,
  DitherPattern,
  DitherStage,
  Source,
  SourceFrame,
} from "@risinghq/ui/dither";

/** The dither scene as a canvas element. */
export const Dither = sceneComponent(dither);
