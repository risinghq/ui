<!-- @component A story over the whole app. It grows out of the card it was
opened from. -->
<script lang="ts">
  import { Expand } from "@risinghq/ui/svelte/expand";
  import { ChevronRight, X } from "lucide";

  import { club } from "./club.svelte.ts";
  import { photo } from "./content.ts";
  import Round from "./Round.svelte";

  const { app }: { app: () => HTMLElement | undefined } = $props();

  const card = () => app()?.querySelector(`[data-story="${club.story.value}"]`);
</script>

<Expand
  open={club.reading}
  onOpenChange={club.closeStory}
  label="Story"
  from={card}
  within={app}
  class="story"
>
  {#snippet picture()}
    <div class="pictures">
      {#each club.story.stories as story (story.value)}
        <img
          src={photo(story.photo)}
          alt=""
          class={{ shown: story.value === club.story.value }}
        />
      {/each}
    </div>
  {/snippet}
  <div class="over">
    <div class="close" data-arrive>
      <Round icon={X} label="Close" tone="clear" onclick={club.closeStory} />
    </div>
    <div class="words" data-arrive aria-live="polite">
      {#each club.story.stories as story (story.value)}
        {const shown = $derived(story.value === club.story.value)}
        <div class={["text", { shown }]} aria-hidden={!shown}>
          <h2>{story.title}</h2>
          <p>{story.text}</p>
        </div>
      {/each}
    </div>
    {#if club.story.stories.length > 1}
      <div data-arrive>
        <Round
          icon={ChevronRight}
          label="Next story"
          tone="marigold"
          onclick={club.nextStory}
        />
      </div>
    {/if}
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
  .text {
    opacity: 0;
    transition: opacity 300ms var(--ease-easy);

    &.shown {
      opacity: 1;
    }
  }

  .over {
    display: grid;
    grid-template: auto 1fr / 1fr auto;
    align-items: end;
    gap: 1rem;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: 1.25rem;
    background: linear-gradient(transparent 45%, rgb(0 0 0 / 75%));
    color: #fff;
  }

  .close {
    grid-column: 1 / -1;
    justify-self: end;
  }

  .words {
    display: grid;
  }

  .text {
    display: grid;
    grid-area: 1 / 1;
    align-content: end;
    gap: 0.75rem;
  }

  h2 {
    margin: 0;
    font-size: 2.625rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1;
  }

  p {
    margin: 0;
    max-inline-size: 17rem;
    line-height: 1.4;
  }
</style>
