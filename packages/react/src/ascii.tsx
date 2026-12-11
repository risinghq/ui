import { ascii } from "@risinghq/ui/ascii";

import { sceneComponent } from "./index.tsx";

export type {
  AsciiOptions,
  AsciiStage,
  AsciiSource,
  AsciiFrame,
} from "@risinghq/ui/ascii";

/** The ascii scene as a canvas element. */
export const Ascii = sceneComponent(ascii);
