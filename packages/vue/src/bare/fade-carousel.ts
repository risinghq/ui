// Written by scripts/vue-from-solid.ts from packages/solid/src/bare/fade-carousel.tsx.
// Change that file and run `bun run vue`.

// The fade carousel's parts with their behaviour and no look: this module
// loads no CSS, and no kit rule selects a part it renders.

import * as base from "../fade/parts.ts";
import { bare } from "./bare.ts";

export const FadeCarouselRoot = bare(base.FadeCarouselRoot);
export const FadeCarouselSlides = bare(base.FadeCarouselSlides);
export const FadeCarouselItem = bare(base.FadeCarouselItem);
export const FadeCarouselPrevious = bare(base.FadeCarouselPrevious);
export const FadeCarouselNext = bare(base.FadeCarouselNext);
export const FadeCarouselIndicatorGroup = bare(base.FadeCarouselIndicatorGroup);
export const FadeCarouselIndicator = bare(base.FadeCarouselIndicator);
export const FadeCarouselPlayToggle = bare(base.FadeCarouselPlayToggle);
