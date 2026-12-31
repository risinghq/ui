<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/carousel.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Carousel as CarouselRoot,
    CarouselPrevious,
    CarouselViewport,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselIndicatorGroup,
    CarouselIndicator,
  } from "@ui-sdk/svelte/carousel";

  import { draw } from "../Draw.svelte";
  import { createMemo, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { CarouselProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/carousel.css";

  let {
    page: boundPage = $bindable(),
    onPageChange: tellPage,
    playing: boundPlaying = $bindable(),
    onPlayingChange: tellPlaying,
    ...given
  }: CarouselProps = $props();
  const partProps = withBound<CarouselProps>(given, {
    page: {
      get: () => boundPage,
      set: (next) => (boundPage = next),
      tell: () => tellPage,
    },
    playing: {
      get: () => boundPlaying,
      set: (next) => (boundPlaying = next),
      tell: () => tellPlaying,
    },
  });

  const words = useWords();
  const slides = createMemo(() => partProps.slides);
</script>

<CarouselRoot
  aria-label={partProps.label}
  page={partProps.page}
  defaultPage={partProps.defaultPage}
  onPageChange={(page) => partProps.onPageChange?.(page)}
  loop={partProps.loop}
  playing={partProps.playing}
  defaultPlaying={partProps.defaultPlaying}
  onPlayingChange={(playing) => partProps.onPlayingChange?.(playing)}
  interval={partProps.interval}
  class={partProps.class}
  ><CarouselPrevious aria-label={words.previousSlide}
    >{@render draw(partProps.previous)}</CarouselPrevious
  ><CarouselViewport
    ><CarouselContent
      >{#each slides() as slide (slide)}<CarouselItem
          >{@render draw(slide.content)}</CarouselItem
        >{/each}</CarouselContent
    ></CarouselViewport
  ><CarouselNext aria-label={words.nextSlide}
    >{@render draw(partProps.next)}</CarouselNext
  >{#if partProps.indicators ?? true}<CarouselIndicatorGroup
      aria-label={words.chooseSlide(partProps.label)}
      >{#each slides() as slide, i (slide)}<CarouselIndicator
          page={i + 1}
          aria-label={slide.label}
        ></CarouselIndicator>{/each}</CarouselIndicatorGroup
    >{/if}</CarouselRoot
>
