<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselRoot,
    CarouselViewport,
  } from "../../src/carousel.ts";
</script>

<CarouselRoot data-bleed aria-label="Windows">
  <CarouselViewport>
    <CarouselContent>
      {#each ["One", "Two", "Three", "Four"] as label (label)}
        <CarouselItem>{label}</CarouselItem>
      {/each}
    </CarouselContent>
  </CarouselViewport>
  <CarouselNext aria-label="Next slide" />
</CarouselRoot>
