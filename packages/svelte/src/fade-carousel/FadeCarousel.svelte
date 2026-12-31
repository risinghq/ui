<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade-carousel.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Takes the props of Carousel, and fades where that one slides.
-->
<script lang="ts">
  import type { CarouselProps } from "../carousel.ts";
  import { draw } from "../Draw.svelte";
  import {
    FadeCarouselRoot,
    FadeCarouselPrevious,
    FadeCarouselSlides,
    FadeCarouselItem,
    FadeCarouselNext,
    FadeCarouselIndicatorGroup,
    FadeCarouselIndicator,
  } from "../fade/parts.ts";
  import { createMemo, withBound } from "../part.ts";
  import { useWords } from "../words.ts";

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

<FadeCarouselRoot
  aria-label={partProps.label}
  count={slides().length}
  bind:page={() => partProps.page, () => {}}
  defaultPage={partProps.defaultPage}
  onPageChange={(page) => partProps.onPageChange?.(page)}
  loop={partProps.loop}
  bind:playing={() => partProps.playing, () => {}}
  defaultPlaying={partProps.defaultPlaying}
  onPlayingChange={(playing) => partProps.onPlayingChange?.(playing)}
  interval={partProps.interval}
  class={partProps.class}
  ><FadeCarouselPrevious aria-label={words.previousSlide}
    >{@render draw(partProps.previous)}</FadeCarouselPrevious
  ><FadeCarouselSlides
    >{#each slides() as slide, i (slide)}<FadeCarouselItem page={i + 1}
        >{@render draw(slide.content)}</FadeCarouselItem
      >{/each}</FadeCarouselSlides
  ><FadeCarouselNext aria-label={words.nextSlide}
    >{@render draw(partProps.next)}</FadeCarouselNext
  >{#if partProps.indicators ?? true}<FadeCarouselIndicatorGroup
      aria-label={words.chooseSlide(partProps.label)}
      >{#each slides() as slide, i (slide)}<FadeCarouselIndicator
          page={i + 1}
          aria-label={slide.label}
        ></FadeCarouselIndicator>{/each}</FadeCarouselIndicatorGroup
    >{/if}</FadeCarouselRoot
>
