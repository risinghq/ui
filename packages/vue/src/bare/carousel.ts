// Written by scripts/vue-from-solid.ts from packages/solid/src/bare/carousel.tsx.
// Change that file and run `bun run vue`.

// The carousel's parts with their behaviour and no look: this module loads no
// CSS, and no kit rule selects a part it renders.

import * as base from "@ui-sdk/vue/carousel";

import { bare } from "./bare.ts";

export const CarouselRoot = bare(base.Carousel);
export const CarouselViewport = bare(base.CarouselViewport);
export const CarouselContent = bare(base.CarouselContent);
export const CarouselItem = bare(base.CarouselItem);
export const CarouselPrevious = bare(base.CarouselPrevious);
export const CarouselNext = bare(base.CarouselNext);
export const CarouselIndicatorGroup = bare(base.CarouselIndicatorGroup);
export const CarouselIndicator = bare(base.CarouselIndicator);
export const CarouselPlayToggle = bare(base.CarouselPlayToggle);
