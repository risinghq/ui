<script lang="ts">
  import { FadeCarousel } from "../../src/fade-carousel.ts";

  const slides = ["One", "Two", "Three"].map((label) => ({
    label,
    content: label,
  }));

  let playing = $state(true);
  const changes = $state<boolean[]>([]);

  function change(next: boolean) {
    changes.push(next);
    playing = next;
  }
</script>

<FadeCarousel
  label="Quotes"
  {slides}
  {playing}
  onPlayingChange={change}
  interval={200}
/>
<button type="button" onclick={() => (playing = !playing)}>Toggle</button>
<output>{changes.join()}</output>
