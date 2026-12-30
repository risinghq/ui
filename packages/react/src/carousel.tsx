// Carousel on @ui-sdk, painted by the theme's carousel.css: the parts, and
// Carousel, which builds them from data. ./bare/carousel has the same parts
// without the look.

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
} from "@ui-sdk/react/carousel";
import type { ReactNode } from "react";

import { useWords } from "./words.tsx";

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
  /** Whether it rotates. A controlled value ignores the motion preference. */
  playing?: boolean;
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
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
  onPlayingChange,
  previous,
  next,
  indicators = true,
  ...options
}: CarouselProps) {
  const words = useWords();
  return (
    <CarouselRoot
      aria-label={label}
      onPageChange={(page) => onPageChange?.(page)}
      onPlayingChange={(playing) => onPlayingChange?.(playing)}
      {...options}
    >
      <CarouselPrevious aria-label={words.previousSlide}>
        {previous}
      </CarouselPrevious>
      <CarouselViewport>
        <CarouselContent>
          {slides.map((slide) => (
            <CarouselItem key={slide.label}>{slide.content}</CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label={words.nextSlide}>{next}</CarouselNext>
      {indicators && (
        <CarouselIndicatorGroup aria-label={words.chooseSlide(label)}>
          {slides.map((slide, i) => (
            <CarouselIndicator
              key={slide.label}
              page={i + 1}
              aria-label={slide.label}
            />
          ))}
        </CarouselIndicatorGroup>
      )}
    </CarouselRoot>
  );
}
