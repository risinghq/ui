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
  /** Milliseconds between automatic moves. Rotation starts paused. */
  interval?: number;
  className?: string;
};

export function Carousel({
  label,
  slides,
  onPageChange,
  ...options
}: CarouselProps) {
  return (
    <Base
      aria-label={label}
      onPageChange={(page) => onPageChange?.(page)}
      {...options}
    >
      <CarouselPrevious aria-label="Previous slide" />
      <CarouselViewport>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.label}>{slide.content}</CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slide" />
      <CarouselIndicatorGroup aria-label={`Choose a slide in ${label}`}>
        {slides.map((slide, i) => (
          <CarouselIndicator
            key={slide.label}
            page={i + 1}
            aria-label={slide.label}
          />
        ))}
      </CarouselIndicatorGroup>
    </Base>
  );
}
