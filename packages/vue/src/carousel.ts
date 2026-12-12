// A row of slides with previous and next buttons and one indicator per page,
// on @ui-sdk Carousel. Touch, wheel and keys scroll it natively.

import "@risinghq/ui/theme/components.css";
import {
  Carousel as Base,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/vue/carousel";
import { h } from "vue";

import { component, type Child } from "./component.ts";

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
  /** Milliseconds between automatic moves. Rotation starts paused. */
  interval?: number;
  class?: unknown;
};

export const Carousel = component<CarouselProps>(
  ({ label, slides, ...options }) =>
    h(Base, { "aria-label": label, ...options }, () => [
      h(CarouselPrevious, { "aria-label": "Previous slide" }),
      h(CarouselViewport, () => [
        h(CarouselContent, () =>
          slides.map((slide) =>
            h(CarouselItem, { key: slide.label }, () => [slide.content]),
          ),
        ),
      ]),
      h(CarouselNext, { "aria-label": "Next slide" }),
      h(
        CarouselIndicatorGroup,
        { "aria-label": `Choose a slide in ${label}` },
        () =>
          slides.map((slide, i) =>
            h(CarouselIndicator, {
              key: slide.label,
              page: i + 1,
              "aria-label": slide.label,
            }),
          ),
      ),
    ]),
  ["loop"],
);
