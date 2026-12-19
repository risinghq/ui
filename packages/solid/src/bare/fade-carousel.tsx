// The fade carousel's parts with their behaviour and no look: this module
// loads no CSS, and no kit rule selects a part it renders.

import * as base from "../fade/parts.tsx";
import { bare } from "./bare.tsx";

export const FadeCarouselRoot = bare(base.FadeCarouselRoot);
export const FadeCarouselSlides = bare(base.FadeCarouselSlides);
export const FadeCarouselItem = bare(base.FadeCarouselItem);
export const FadeCarouselPrevious = bare(base.FadeCarouselPrevious);
export const FadeCarouselNext = bare(base.FadeCarouselNext);
export const FadeCarouselIndicatorGroup = bare(base.FadeCarouselIndicatorGroup);
export const FadeCarouselIndicator = bare(base.FadeCarouselIndicator);
export const FadeCarouselPlayToggle = bare(base.FadeCarouselPlayToggle);
