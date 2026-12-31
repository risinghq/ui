// A carousel that crossfades, painted by the theme's carousel.css: the parts,
// and FadeCarousel, which builds them from data. ./bare/fade-carousel has the
// same parts without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/carousel.css";
import type { JSX } from "@solidjs/web";
import { For, Show, createMemo } from "solid-js";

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
export function FadeCarousel(props: CarouselProps): JSX.Element {
  const words = useWords();
  const slides = createMemo(() => props.slides);
  return (
    <FadeCarouselRoot
      aria-label={props.label}
      count={slides().length}
      page={props.page}
      defaultPage={props.defaultPage}
      onPageChange={(page) => props.onPageChange?.(page)}
      loop={props.loop}
      playing={props.playing}
      defaultPlaying={props.defaultPlaying}
      onPlayingChange={(playing) => props.onPlayingChange?.(playing)}
      interval={props.interval}
      class={props.class}
    >
      <FadeCarouselPrevious aria-label={words.previousSlide}>
        {props.previous}
      </FadeCarouselPrevious>
      <FadeCarouselSlides>
        <For each={slides()}>
          {(slide, i) => (
            <FadeCarouselItem page={i() + 1}>{slide.content}</FadeCarouselItem>
          )}
        </For>
      </FadeCarouselSlides>
      <FadeCarouselNext aria-label={words.nextSlide}>
        {props.next}
      </FadeCarouselNext>
      <Show when={props.indicators ?? true}>
        <FadeCarouselIndicatorGroup aria-label={words.chooseSlide(props.label)}>
          <For each={slides()}>
            {(slide, i) => (
              <FadeCarouselIndicator page={i() + 1} aria-label={slide.label} />
            )}
          </For>
        </FadeCarouselIndicatorGroup>
      </Show>
    </FadeCarouselRoot>
  );
}
