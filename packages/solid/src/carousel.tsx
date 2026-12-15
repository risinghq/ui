// A row of slides with previous and next buttons and, by default, one
// indicator per page, on @ui-sdk Carousel. Touch, wheel and keys scroll it natively.

import "@risinghq/ui/theme/components.css";
import type { JSX } from "@solidjs/web";
import {
  Carousel as Base,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/solid/carousel";
import { For, Show } from "solid-js";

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
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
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
  return (
    <Base
      aria-label={props.label}
      page={props.page}
      defaultPage={props.defaultPage}
      onPageChange={(page) => props.onPageChange?.(page)}
      loop={props.loop}
      defaultPlaying={props.defaultPlaying}
      interval={props.interval}
      class={props.class}
    >
      <CarouselPrevious aria-label="Previous slide">
        {props.previous}
      </CarouselPrevious>
      <CarouselViewport>
        <CarouselContent>
          <For each={props.slides}>
            {(slide) => <CarouselItem>{slide.content}</CarouselItem>}
          </For>
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext aria-label="Next slide">{props.next}</CarouselNext>
      <Show when={props.indicators ?? true}>
        <CarouselIndicatorGroup aria-label={`Choose a slide in ${props.label}`}>
          <For each={props.slides}>
            {(slide, i) => (
              <CarouselIndicator page={i() + 1} aria-label={slide.label} />
            )}
          </For>
        </CarouselIndicatorGroup>
      </Show>
    </Base>
  );
}
