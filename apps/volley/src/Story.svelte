<!-- @component A story over the whole app. It grows out of the card it was
opened from. -->
<script lang="ts">
  import { Expand } from "@risinghq/ui/svelte/expand";
  import { ChevronRight, X } from "lucide";

  import { club } from "./club.svelte.ts";
  import { STORIES, photo } from "./content.ts";
  import Round from "./Round.svelte";

  let place: HTMLElement;

  /** The card of the screen that shows: the photo at home, or the top of the
   * coach's pile. */
  const card = () =>
    place.parentElement!.querySelector(
      `[data-active] ${club.place === "home" ? "[data-today]" : "[data-top] [data-drill]"}`,
    );
</script>

<span bind:this={place} hidden></span>
<Expand
  open={club.reading}
  onOpenChange={club.closeStory}
  label="Story"
  from={card}
  inside
  class="story"
>
  {#snippet picture()}
    <div class="pictures">
      {#each STORIES as story (story.value)}
        <img
          src={photo(story.photo)}
          alt=""
          class={{ shown: story.value === club.story }}
        />
      {/each}
    </div>
  {/snippet}
  <div class="over">
    <div class="close">
      <Round icon={X} label="Close" tone="clear" onclick={club.closeStory} />
    </div>
    <div class="words" aria-live="polite">
      {#each STORIES as story (story.value)}
        {const shown = $derived(story.value === club.story)}
        <div class={["text", { shown }]} aria-hidden={!shown}>
          <h2 data-arrive={shown ? 180 : undefined}>{story.title}</h2>
          <p data-arrive={shown ? 280 : undefined}>{story.text}</p>
        </div>
      {/each}
    </div>
    <div class="next">
      <Round
        icon={ChevronRight}
        label="Next story"
        tone="lime"
        onclick={club.nextStory}
      />
    </div>
  </div>
</Expand>

<style>
  .pictures {
    display: grid;

    & img {
      grid-area: 1 / 1;
      inline-size: 100%;
      block-size: 100%;
      min-block-size: 0;
      object-fit: cover;
    }
  }

  .pictures img,
  .text > * {
    opacity: 0;
    transition: opacity 150ms linear;
  }

  .pictures .shown,
  .text.shown > * {
    opacity: 1;
  }

  /* The next words wait until the last ones are gone. */
  .text.shown > * {
    transition: opacity 120ms 180ms linear;
  }

  .text.shown > p {
    transition-delay: 270ms;
  }

  .over {
    display: grid;
    grid-template: auto 1fr / 1fr auto;
    align-items: end;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: max(3.4rem, var(--phone-top)) 1.375rem 3.15rem 1.5rem;
    color: #fff;
  }

  .close {
    grid-column: 1 / -1;
    justify-self: end;
    margin-inline-end: -0.25rem;
  }

  .next {
    --round: 3rem;
  }

  .words {
    display: grid;
  }

  .text {
    display: grid;
    grid-area: 1 / 1;
    align-content: end;
    gap: 0.875rem;
  }

  h2 {
    margin: 0;
    max-inline-size: 14rem;
    font-size: 2.875rem;
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 2.75rem;
  }

  p {
    margin: 0;
    max-inline-size: 17rem;
    line-height: 1.35;
  }
</style>
