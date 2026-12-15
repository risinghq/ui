// A row of slides with previous and next buttons and, by default, one
// indicator per page, on @ui-sdk Carousel. Touch, wheel and keys scroll it natively.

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
} from "@ui-sdk/react/carousel";
import type { ReactNode } from "react";

export type Slide = {
  /** Names the slide's indicator. */
  label: string;
  content: ReactNode;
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
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  /** Milliseconds between automatic moves. Defaults to 5000. */
  interval?: number;
  /** The previous button's content. An `svg` replaces the arrow. */
  previous?: ReactNode;
  /** The next button's content. An `svg` replaces the arrow. */
  next?: ReactNode;
  /** Renders one dot per slide. Defaults to true. */
  indicators?: boolean;
  className?: string;
};

export function Carousel({
  label,
  slides,
  onPageChange,
  previous,
  next,
  indicators = true,
  ...options
}: CarouselProps) {
  return (
    <Base
      aria-label={label}
      onPageChange={(page) => onPageChange?.(page)}
      {...options}
    >
      <CarouselPrevious aria-label="Previous slide">
        {previous}
      </CarouselPrevious>
      <CarouselViewport>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.label}>{slide.content}</CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slide">{next}</CarouselNext>
      {indicators && (
        <CarouselIndicatorGroup aria-label={`Choose a slide in ${label}`}>
          {slides.map((slide, i) => (
            <CarouselIndicator
              key={slide.label}
              page={i + 1}
              aria-label={slide.label}
            />
          ))}
        </CarouselIndicatorGroup>
      )}
    </Base>
  );
}
