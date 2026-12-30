// A carousel that crossfades, painted by the theme's carousel.css: the parts,
// and FadeCarousel, which builds them from data. ./bare/fade-carousel has the
// same parts without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/carousel.css";
import type { CarouselProps } from "./carousel.tsx";
import {
  FadeCarouselIndicator,
  FadeCarouselIndicatorGroup,
  FadeCarouselItem,
  FadeCarouselNext,
  FadeCarouselPrevious,
  FadeCarouselRoot,
  FadeCarouselSlides,
} from "./fade/parts.tsx";
import { useWords } from "./words.tsx";

export {
  FadeCarouselIndicator,
  FadeCarouselIndicatorGroup,
  FadeCarouselItem,
  FadeCarouselNext,
  FadeCarouselPrevious,
  FadeCarouselRoot,
  FadeCarouselSlides,
};
export type { FadeCarouselOptions } from "./fade/parts.tsx";

/** Takes the props of Carousel, and fades where that one slides. */
export function FadeCarousel({
  label,
  slides,
  previous,
  next,
  indicators = true,
  ...options
}: CarouselProps) {
  const words = useWords();
  return (
    <FadeCarouselRoot aria-label={label} count={slides.length} {...options}>
      <FadeCarouselPrevious aria-label={words.previousSlide}>
        {previous}
      </FadeCarouselPrevious>
      <FadeCarouselSlides>
        {slides.map((slide, i) => (
          <FadeCarouselItem key={slide.label} page={i + 1}>
            {slide.content}
          </FadeCarouselItem>
        ))}
      </FadeCarouselSlides>
      <FadeCarouselNext aria-label={words.nextSlide}>{next}</FadeCarouselNext>
      {indicators && (
        <FadeCarouselIndicatorGroup aria-label={words.chooseSlide(label)}>
          {slides.map((slide, i) => (
            <FadeCarouselIndicator
              key={slide.label}
              page={i + 1}
              aria-label={slide.label}
            />
          ))}
        </FadeCarouselIndicatorGroup>
      )}
    </FadeCarouselRoot>
  );
}
