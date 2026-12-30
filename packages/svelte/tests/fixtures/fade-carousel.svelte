<script lang="ts">
  import { FadeCarousel } from "../../src/fade-carousel.ts";

  const slides = ["One", "Two", "Three"].map((label) => ({
    label,
    content: label,
  }));
</script>

<FadeCarousel label="Quotes" {slides} defaultPlaying interval={200} />
