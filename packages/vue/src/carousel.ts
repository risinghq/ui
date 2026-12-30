// Carousel on @ui-sdk, painted by the theme's carousel.css: the parts, and
// Carousel, which builds them from data.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/carousel.css";
import {
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Carousel as CarouselRoot,
  CarouselViewport,
} from "@ui-sdk/vue/carousel";
import { h } from "vue";

import { component, type Child } from "./component.ts";
import { useWords } from "./words.ts";

export {
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot,
  CarouselViewport,
};

export type Slide = {
  /** Names the slide's indicator. */
  label: string;
  content: Child;
};

export type CarouselProps = {
  /** Names the carousel. */
  label: string;
  slides: Slide[];
  /** The current page, from 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Wraps from the last slide to the first. */
  loop?: boolean;
  /** Whether it rotates. A controlled value ignores the motion preference. */
  playing?: boolean;
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Milliseconds between automatic moves. Defaults to 5000. */
  interval?: number;
  /** The previous button's content. An `svg` replaces the arrow. */
  previous?: Child;
  /** The next button's content. An `svg` replaces the arrow. */
  next?: Child;
  /** Renders one dot per slide. Defaults to true. */
  indicators?: boolean;
  class?: unknown;
};

const dots = (label: string, slides: Slide[]) =>
  h(
    CarouselIndicatorGroup,
    { "aria-label": useWords().chooseSlide(label) },
    () =>
      slides.map((slide, i) =>
        h(CarouselIndicator, {
          key: slide.label,
          page: i + 1,
          "aria-label": slide.label,
        }),
      ),
  );

export const Carousel = component<CarouselProps>(
  ({ label, slides, previous, next, indicators = true, ...options }) =>
    h(CarouselRoot, { "aria-label": label, ...options }, () => [
      h(CarouselPrevious, { "aria-label": useWords().previousSlide }, () => [
        previous,
      ]),
      h(CarouselViewport, () => [
        h(CarouselContent, () =>
          slides.map((slide) =>
            h(CarouselItem, { key: slide.label }, () => [slide.content]),
          ),
        ),
      ]),
      h(CarouselNext, { "aria-label": useWords().nextSlide }, () => [next]),
      indicators ? dots(label, slides) : null,
    ]),
  ["loop", "playing", "defaultPlaying", "indicators"],
);
