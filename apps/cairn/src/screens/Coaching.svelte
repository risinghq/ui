<!-- @component The guide's advice for one skill, and the walk to try it on. -->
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
    MessageCircle,
    Search,
  } from "lucide";

  import { club } from "../club.svelte.ts";
  import { SKILLS, TRAIL, photo, type SkillName } from "../content.ts";
  import Heading from "../Heading.svelte";
  import Round from "../Round.svelte";

  let words = $state("");

  const skill = $derived(SKILLS.find(({ value }) => value === club.skill)!);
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

{#snippet walk(value: SkillName)}
  {const story = TRAIL.find((one) => one.value === value)!}
  {const name = SKILLS.find((one) => one.value === value)!.walk}
  {const kept = $derived(club.kept.includes(value))}
  <div class="walk" data-story={value}>
    <img src={photo(story.photo)} alt="" draggable="false" />
    <div class="keep">
      <Round
        icon={Bookmark}
        label="Keep {name}"
        aria-pressed={kept}
        tone={kept ? "marigold" : "plain"}
        onclick={() => club.keep(value)}
      />
    </div>
    <span class="name">{name}</span>
    <Round
      icon={ArrowUpRight}
      label="Read about {name}"
      onclick={club.openTrail}
    />
  </div>
{/snippet}
{#snippet climbing()}{@render walk("climbing")}{/snippet}
{#snippet maps()}{@render walk("maps")}{/snippet}
{#snippet pace()}{@render walk("pace")}{/snippet}

<div class="coaching">
  <div class="top">
    <h1>Guide</h1>
    <span class="kept">Kept · {club.kept.length}</span>
  </div>

  <label class="search">
    <Icon icon={Search} />
    <input
      type="search"
      placeholder="Search the tips"
      bind:value={words}
      oninput={search}
    />
  </label>

  <ChipPicker
    label="Skill"
    fill
    value={club.skill}
    onValueChange={club.pick}
    options={SKILLS.map(({ value, name }) => ({ value, label: name }))}
  />

  <div class="tip" aria-live="polite">
    <p>
      {#if missing}
        <span>No tip about “{words.trim()}”</span>
        <strong>Ask Tomás and he will write one.</strong>
      {:else}
        <span>Tomás · {skill.name}</span>
        <strong>{skill.tip}</strong>
      {/if}
    </p>
    <Avatar name="Tomás Rey" />
  </div>

  <Heading
    title="On the trail"
    action="Next"
    icon={ChevronRight}
    onclick={() => turn(1)}
  />

  <div class="pile">
    <CardStack
      label="Walks"
      value={club.skill}
      onValueChange={club.pick}
      cards={[
        { value: "climbing", content: climbing },
        { value: "maps", content: maps },
        { value: "pace", content: pace },
      ]}
    />
  </div>

  <div class="turn">
    <Round icon={ChevronLeft} label="Previous walk" onclick={() => turn(-1)} />
    <span class="dots" aria-hidden="true">
      {#each SKILLS as { value } (value)}
        <i class={{ on: value === club.skill }}></i>
      {/each}
    </span>
    <Round icon={ChevronRight} label="Next walk" onclick={() => turn(1)} />
  </div>

  <Button
    variant="primary"
    size="lg"
    style="width: 100%"
    onclick={() => club.go("chat")}
  >
    Write to Tomás <Icon icon={MessageCircle} />
  </Button>
</div>

<style>
  .coaching {
    display: grid;
    gap: 0.625rem;
    padding: 0.25rem 1rem 1rem;
    font-size: 0.875rem;
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  h1 {
    margin: 0;
    font-size: 2rem;
    font-weight: 500;
    letter-spacing: -0.03em;
  }

  .kept {
    padding: 0.5rem 0.875rem;
    border-radius: 99px;
    background: var(--surface-raised);
    font-size: 0.8125rem;
  }

  .search {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding-inline: 1rem;
    border-radius: 99px;
    background: var(--surface-raised);

    &:focus-within {
      box-shadow: var(--focus-ring);
    }

    & input {
      flex: 1;
      min-inline-size: 0;
      min-block-size: 2.625rem;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-size: 1rem;
      outline: none;
    }
  }

  .tip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    min-block-size: 3.75rem;
    padding: 0.625rem 0.875rem;
    border-radius: 1.25rem;
    background: var(--sky-soft);

    & p {
      margin: 0;
    }

    & span {
      font-size: 0.75rem;
    }

    & strong {
      display: block;
      font-weight: 600;
      line-height: 1.3;
    }

    & > :global([data-slot="avatar"]) {
      inline-size: 3.25rem;
      block-size: 3.25rem;
      border-radius: 1rem;
      background: var(--marigold);
      color: var(--fg);
    }
  }

  .pile {
    --card-stack-step: 0px;
    --card-stack-tilt: 5deg;
    --card-stack-shrink: 0.95;
    --card-stack-duration: 380ms;
    --card-stack-ease: var(--ease-out);
    padding: 0.5rem 2.25rem;
  }

  .walk {
    position: relative;
    display: flex;
    align-items: end;
    justify-content: space-between;
    box-sizing: border-box;
    block-size: 12.5rem;
    padding: 0.75rem;
    overflow: hidden;
    border-radius: 1.5rem;

    & img {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }

    & > :global(button) {
      position: relative;
    }
  }

  .keep {
    position: absolute;
    inset: 0.75rem 0.75rem auto auto;
  }

  .name {
    position: relative;
    padding: 0.5rem 0.875rem;
    border-radius: 99px;
    background: rgb(20 26 24 / 75%);
    color: #fff;
    font-weight: 600;
  }

  .turn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-inline: 2.25rem;
  }

  .dots {
    display: flex;
    gap: 0.375rem;

    & i {
      inline-size: 0.5rem;
      block-size: 0.5rem;
      border-radius: 99px;
      background: color-mix(in oklch, var(--fg) 22%, transparent);
      transition:
        inline-size 220ms var(--ease-out),
        background-color 220ms var(--ease-easy);

      &.on {
        inline-size: 1.375rem;
        background: var(--fg);
      }
    }
  }
</style>
