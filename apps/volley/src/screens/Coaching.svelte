<!-- @component The coach's advice for one stroke, and the drill to try it on. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Button } from "@risinghq/ui/svelte/button";
  import { CardStack } from "@risinghq/ui/svelte/card-stack";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import {
    ArrowUpRight,
    Bookmark,
    ChevronLeft,
    ChevronRight,
    MessageCircleMore,
    Search,
  } from "lucide";

  import { club } from "../club.svelte.ts";
  import {
    DRILLS,
    SKILLS,
    photo,
    skillOf,
    type SkillName,
  } from "../content.ts";
  import Heading from "../Heading.svelte";
  import Round from "../Round.svelte";
  import Title from "../Title.svelte";

  let words = $state("");

  const skill = $derived(skillOf(club.skill));
  const missing = $derived(words.trim() !== "" && !find(words));

  function find(text: string) {
    const wanted = text.trim().toLowerCase();
    return SKILLS.find(({ name, tip }) =>
      `${name} ${tip}`.toLowerCase().includes(wanted),
    );
  }

  function search() {
    const found = words.trim() && find(words);
    if (found) club.pick(found.value);
  }

  function turn(step: number) {
    const at = SKILLS.findIndex(({ value }) => value === club.skill);
    club.pick(SKILLS.at((at + step) % SKILLS.length)!.value);
  }
</script>

{#snippet drill(value: SkillName)}
  {const card = DRILLS.find((one) => one.value === value)!}
  {const saved = $derived(club.saved.includes(value))}
  <div class="drill" data-drill>
    <img src={photo(card.photo)} alt="" draggable="false" />
    <div class="save">
      <Round
        icon={Bookmark}
        label="Save {card.name}"
        aria-pressed={saved}
        tone={saved ? "lime" : "plain"}
        onclick={() => club.save(value)}
      />
    </div>
    <span class="name">{card.name}</span>
    <div class="read">
      <Round
        icon={ArrowUpRight}
        label="Read about {card.name}"
        onclick={() => club.read(card.story)}
      />
    </div>
  </div>
{/snippet}
{#snippet forehand()}{@render drill("forehand")}{/snippet}
{#snippet serve()}{@render drill("serve")}{/snippet}
{#snippet footwork()}{@render drill("footwork")}{/snippet}

<div class="coaching">
  <Title title="Coaching">
    <span class="saved">Saved · {club.saved.length}</span>
  </Title>

  <label class="search">
    <Icon icon={Search} />
    <input
      type="search"
      placeholder="Search coaching tips"
      bind:value={words}
      oninput={search}
    />
  </label>

  <div class="strokes">
    <ChipPicker
      label="Stroke"
      fill
      value={club.skill}
      onValueChange={club.pick}
      options={SKILLS.map(({ value, name }) => ({ value, label: name }))}
    />
  </div>

  <div class="tip" aria-live="polite">
    <p>
      {#if missing}
        <span>No tip about “{words.trim()}”</span>
        <strong>Ask Leo and he will write one.</strong>
      {:else}
        <span>Coach Leo · {skill.name}</span>
        {#key skill}<strong class="new">{skill.tip}</strong>{/key}
      {/if}
    </p>
    <Avatar name="Leo" src={photo("leo")} />
  </div>

  <Heading
    title="On court"
    action="Next"
    icon={ChevronRight}
    onclick={() => turn(1)}
  />

  <div class="pile">
    <CardStack
      label="Drills"
      value={club.skill}
      onValueChange={club.pick}
      cards={[
        { value: "forehand", content: forehand },
        { value: "serve", content: serve },
        { value: "footwork", content: footwork },
      ]}
    />
  </div>

  <div class="turn">
    <Round icon={ChevronLeft} label="Previous drill" onclick={() => turn(-1)} />
    <span class="dots" aria-hidden="true">
      {#each SKILLS as { value } (value)}
        <i class={{ on: value === club.skill }}></i>
      {/each}
    </span>
    <Round icon={ChevronRight} label="Next drill" onclick={() => turn(1)} />
  </div>

  <Button
    variant="primary"
    size="lg"
    class="message"
    onclick={() => club.go("chat")}
  >
    Message Coach Leo <Icon icon={MessageCircleMore} />
  </Button>
</div>

<style>
  .coaching {
    padding: 0.875rem var(--side) 1rem;
    font-size: 0.875rem;

    & > :global(header) {
      margin-block: 0.75rem 1rem;
    }

    & :global(.message) {
      inline-size: 100%;
      block-size: 2.875rem;
      margin-block-start: 0.4375rem;
      font-size: 1rem;
      font-weight: 600;
      gap: 0.625rem;
    }

    & :global(.message svg) {
      inline-size: 1.25rem;
      block-size: 1.25rem;
    }
  }

  .saved {
    padding: 0.5625rem 0.9375rem;
    border-radius: 99px;
    background: var(--surface-raised);
    font-size: 0.8125rem;
    line-height: 1.25rem;
  }

  .search {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    block-size: 2.61rem;
    margin-block: 0.6875rem 0.65rem;
    padding-inline: 0.9375rem;
    border-radius: 99px;
    background: var(--surface-raised);

    & > :global(svg) {
      color: var(--fg-muted);
      font-size: 1.25rem;
      stroke-width: 1.75;
    }

    &:focus-within {
      box-shadow: var(--focus-ring);
    }

    & input {
      flex: 1;
      letter-spacing: -0.015em;
      min-inline-size: 0;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      outline: none;
    }

    /* A phone zooms into a field with smaller text. */
    @media (pointer: coarse) {
      & input {
        font-size: 1rem;
      }
    }
  }

  .strokes {
    --chip-picker-gap: 0.5rem;
    --chip-picker-padding: 0.5rem 0.25rem;
    line-height: 1.225rem;

    & :global([data-slot="chip-picker-item"]) {
      box-shadow: var(--lift);
    }

    & :global([aria-checked="true"]) {
      font-weight: 600;
    }
  }

  .tip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    box-sizing: border-box;
    min-block-size: 5.43rem;
    margin-block-start: 0.65rem;
    padding: 0.5rem 0.8125rem;
    border-radius: 1.625rem;
    background: var(--mint-soft);

    & p {
      margin: 0;
    }

    & span {
      color: #3f5955;
      font-size: 0.8125rem;
    }

    & strong {
      display: block;
      margin-block-start: 0.125rem;
      font-size: 1rem;
      font-weight: 500;
      letter-spacing: -0.01em;
      line-height: 1.35;
    }

    & > :global([data-slot="avatar"]) {
      flex: none;
      inline-size: 4.2rem;
      block-size: 4.2rem;
      border-radius: 1.375rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .new {
      transition: opacity 100ms 20ms linear;

      @starting-style {
        opacity: 0;
      }
    }
  }

  .pile {
    --card-stack-step: 0px;
    --card-stack-fan: 5deg;
    --card-stack-spread: 2.6rem;
    --card-stack-duration: 380ms;
    --card-stack-ease: var(--ease-out);
    padding-inline: 2.42rem;

    /* The cards behind are only pictures, both as tall. */
    & :global([data-slot="card-stack-card"]:not([data-top])) {
      scale: 0.92;

      & :global(:is(.save, .read, .name)) {
        opacity: 0;
      }
    }
  }

  .drill {
    --round: 2.375rem;
    position: relative;
    box-sizing: border-box;
    block-size: 14.6rem;
    overflow: hidden;
    border-radius: 1.75rem;

    & img {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  .save {
    position: absolute;
    inset: 0.875rem 0.875rem auto auto;
  }

  .read {
    --round: 2.25rem;
    position: absolute;
    inset: auto 0.75rem 1.0625rem auto;
  }

  .name {
    position: absolute;
    inset: auto auto 1rem 0.8125rem;
    padding: 0.5625rem 0.8125rem;
    border-radius: 99px;
    background: #23272a;
    color: #fff;
    font-size: 1.125rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.375rem;
  }

  .turn {
    --round: 2rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-block-start: 0.375rem;
    padding-inline: 2rem;
  }

  .dots {
    display: flex;
    gap: 0.375rem;

    & i {
      inline-size: 0.4375rem;
      block-size: 0.4375rem;
      border-radius: 99px;
      background: #c6cacf;
      transition:
        inline-size 220ms var(--ease-out),
        background-color 220ms var(--ease-easy);

      &.on {
        inline-size: 1.5rem;
        background: var(--fg);
      }
    }
  }
</style>
