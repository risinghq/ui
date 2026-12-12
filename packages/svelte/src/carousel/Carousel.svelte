<!-- A row of slides with previous and next buttons and one indicator per
  page. Touch, wheel and keys scroll it natively. -->
<script lang="ts" module>
  import type { Child } from "../types.ts";

  export type Slide = {
    /** Names the slide's indicator. */
    label: string;
    content: Child;
  };
</script>

<script lang="ts">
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
  } from "@ui-sdk/svelte/carousel";
  import type { ClassValue } from "svelte/elements";

  import Content from "../shared/Content.svelte";

  let {
    label,
    slides,
    ...options
  }: {
    /** Names the carousel. */
    label: string;
    slides: readonly Slide[];
    /** The current page, from 1. */
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
    /** Wraps from the last slide to the first. */
    loop?: boolean;
    /** Milliseconds between automatic moves. Rotation starts paused. */
    interval?: number;
    class?: ClassValue;
  } = $props();
</script>

<Base aria-label={label} {...options}>
  <CarouselPrevious aria-label="Previous slide" />
  <CarouselViewport>
    <CarouselContent>
      {#each slides as slide (slide.label)}
        <CarouselItem><Content value={slide.content} /></CarouselItem>
      {/each}
    </CarouselContent>
  </CarouselViewport>
  <CarouselNext aria-label="Next slide" />
  <CarouselIndicatorGroup aria-label={`Choose a slide in ${label}`}>
    {#each slides as slide, i (slide.label)}
      <CarouselIndicator page={i + 1} aria-label={slide.label} />
    {/each}
  </CarouselIndicatorGroup>
</Base>
