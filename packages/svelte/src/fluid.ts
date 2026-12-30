import { fluid } from "@risinghq/ui/fluid";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/fluid.tsx. Change that file and run `bun run svelte`.
import { sceneComponent } from "./index.ts";

/** The fluid scene as a canvas element. */
export const Fluid = sceneComponent(fluid);

export type { FluidOptions, FluidStage } from "@risinghq/ui/fluid";
