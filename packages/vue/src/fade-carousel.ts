// Written by scripts/vue-from-solid.ts from packages/solid/src/fade-carousel.tsx.
// Change that file and run `bun run vue`.

// A carousel that crossfades, painted by the theme's carousel.css: the parts,
// and FadeCarousel, which builds them from data. ./bare/fade-carousel has the
// same parts without the look.

import type { CarouselProps } from "./carousel.ts";
import { component } from "./component.ts";

import "@risinghq/ui/theme/components.css";

import {
  FadeCarouselIndicator,
  FadeCarouselIndicatorGroup,
  FadeCarouselItem,
  FadeCarouselNext,
  FadeCarouselPrevious,
  FadeCarouselRoot,
  FadeCarouselSlides,
} from "./fade/parts.ts";
import { h } from "./part.ts";

export {
  FadeCarouselIndicator,
  FadeCarouselIndicatorGroup,
  FadeCarouselItem,
  FadeCarouselNext,
  FadeCarouselPrevious,
  FadeCarouselRoot,
  FadeCarouselSlides,
};
export type { FadeCarouselOptions } from "./fade/parts.ts";

/** Takes the props of Carousel, and fades where that one slides. */
export const FadeCarousel = component<CarouselProps>((props) => {
  return h(
    FadeCarouselRoot,
    {
      "aria-label": props.label,
      count: props.slides.length,
      page: props.page,
      defaultPage: props.defaultPage,
      onPageChange: (page) => props.onPageChange?.(page),
      loop: props.loop,
      playing: props.playing,
      defaultPlaying: props.defaultPlaying,
      onPlayingChange: (playing) => props.onPlayingChange?.(playing),
      interval: props.interval,
      class: props.class,
    },
    () => [
      h(FadeCarouselPrevious, { "aria-label": "Previous slide" }, () => [
        props.previous,
      ]),
      h(FadeCarouselSlides, null, () => [
        props.slides.map((slide, i) =>
          h(FadeCarouselItem, { page: i + 1 }, () => [slide.content]),
        ),
      ]),
      h(FadeCarouselNext, { "aria-label": "Next slide" }, () => [props.next]),
      (props.indicators ?? true)
        ? h(
            FadeCarouselIndicatorGroup,
            { "aria-label": `Choose a slide in ${props.label}` },
            () => [
              props.slides.map((slide, i) =>
                h(FadeCarouselIndicator, {
                  page: i + 1,
                  "aria-label": slide.label,
                }),
              ),
            ],
          )
        : null,
    ],
  );
});
