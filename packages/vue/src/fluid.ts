import { fluid } from "@risinghq/ui/fluid";

import { sceneComponent } from "./index.ts";

export type { FluidOptions, FluidStage } from "@risinghq/ui/fluid";

/** The fluid scene as a canvas element. */
export const Fluid = sceneComponent(fluid);
