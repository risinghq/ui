// Carousel on @ui-sdk, painted by the theme's carousel.css: the parts, and
// Carousel, which builds them from data. ./bare/carousel has the same parts
// without the look.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/carousel.css";
import type { JSX } from "@solidjs/web";
import {
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Carousel as CarouselRoot,
  CarouselViewport,
} from "@ui-sdk/solid/carousel";
import { For, Show, createMemo } from "solid-js";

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
  content: JSX.Element;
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
  previous?: JSX.Element;
  /** The next button's content. An `svg` replaces the arrow. */
  next?: JSX.Element;
  /** Renders one dot per slide. Defaults to true. */
  indicators?: boolean;
  class?: string;
};

export function Carousel(props: CarouselProps) {
  const words = useWords();
  const slides = createMemo(() => props.slides);
  return (
    <CarouselRoot
      aria-label={props.label}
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
      <CarouselPrevious aria-label={words.previousSlide}>
        {props.previous}
      </CarouselPrevious>
      <CarouselViewport>
        <CarouselContent>
          <For each={slides()}>
            {(slide) => <CarouselItem>{slide.content}</CarouselItem>}
          </For>
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label={words.nextSlide}>{props.next}</CarouselNext>
      <Show when={props.indicators ?? true}>
        <CarouselIndicatorGroup aria-label={words.chooseSlide(props.label)}>
          <For each={slides()}>
            {(slide, i) => (
              <CarouselIndicator page={i() + 1} aria-label={slide.label} />
            )}
          </For>
        </CarouselIndicatorGroup>
      </Show>
    </CarouselRoot>
  );
}
