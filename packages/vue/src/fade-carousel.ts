// Written by scripts/vue-from-solid.ts from packages/solid/src/fade-carousel.tsx.
// Change that file and run `bun run vue`.

// A carousel that crossfades, painted by the theme's carousel.css: the parts,
// and FadeCarousel, which builds them from data. ./bare/fade-carousel has the
// same parts without the look.

import type { CarouselProps } from "./carousel.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/carousel.css";

import {
  FadeCarouselIndicator,
  FadeCarouselIndicatorGroup,
  FadeCarouselItem,
  FadeCarouselNext,
  FadeCarouselPrevious,
  FadeCarouselRoot,
  FadeCarouselSlides,
} from "./fade/parts.ts";
import { h, part } from "./part.ts";
import { useWords } from "./words.ts";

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
export const FadeCarousel = part<CarouselProps>(
  "FadeCarousel",
  {
    props: [
      "slides",
      "label",
      "page",
      "defaultPage",
      "onPageChange",
      "loop",
      "playing",
      "defaultPlaying",
      "onPlayingChange",
      "interval",
      "previous",
      "next",
      "indicators",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const slides = () => props.slides;
    return () =>
      h(
        FadeCarouselRoot,
        {
          "aria-label": props.label,
          count: slides().length,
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
          h(FadeCarouselPrevious, { "aria-label": words.previousSlide }, () => [
            props.previous,
          ]),
          h(FadeCarouselSlides, null, () => [
            slides().map((slide, i) =>
              h(FadeCarouselItem, { page: i + 1 }, () => [slide.content]),
            ),
          ]),
          h(FadeCarouselNext, { "aria-label": words.nextSlide }, () => [
            props.next,
          ]),
          (props.indicators ?? true)
            ? h(
                FadeCarouselIndicatorGroup,
                { "aria-label": words.chooseSlide(props.label) },
                () => [
                  slides().map((slide, i) =>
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
  },
);
