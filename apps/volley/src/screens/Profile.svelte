<!-- @component The member, and the levels they have passed. -->
<script lang="ts">
  import { Accordion } from "@risinghq/ui/svelte/accordion";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { LevelPicker } from "@risinghq/ui/svelte/level-picker";
  import { ChevronDown } from "lucide";

  import { club } from "../club.svelte.ts";
  import { LEVELS, photo, skillOf, type SkillName } from "../content.ts";
  import Heading from "../Heading.svelte";

  const twoDigits = (level: number) => String(level).padStart(2, "0");
</script>

{#snippet levels(skill: SkillName)}
  <p class="hint">Choose your highest completed level</p>
  <LevelPicker
    label={skillOf(skill).name}
    levels={LEVELS}
    format={twoDigits}
    bind:value={club.levels[skill]}
  />
{/snippet}
{#snippet forehand()}{@render levels("forehand")}{/snippet}
{#snippet serve()}{@render levels("serve")}{/snippet}
{#snippet footwork()}{@render levels("footwork")}{/snippet}
{#snippet chevron()}<Icon icon={ChevronDown} />{/snippet}

<div class="profile">
  <div class="who">
    <img src={photo("mia")} alt="Mia hitting a forehand" />
    <div>
      <h1>Mia<br />Brooks</h1>
      <p>Right-handed · Club player</p>
    </div>
  </div>

  <div class="numbers">
    <p>
      <b>{club.passed}</b>
      <span class="what">Levels<br />passed</span>
    </p>
    <p><b>86</b> <span class="what">Shot<br />accuracy %</span></p>
  </div>

  <Heading
    title="My exercises"
    action="Progress"
    onclick={() => club.go("progress")}
  />

  <div class="skills">
    <Accordion
      defaultValue={["forehand"]}
      icon={chevron}
      items={[
        { value: "forehand", title: "Forehand", content: forehand },
        { value: "serve", title: "Serve", content: serve },
        { value: "footwork", title: "Footwork", content: footwork },
      ]}
    />
  </div>
</div>

<style>
  .profile {
    padding: 0.8rem var(--side) 1rem;

    & > :global(header) {
      margin-block: 1.5rem 0.875rem;
    }
  }

  .who {
    display: flex;
    align-items: center;
    gap: 1rem;

    & img {
      inline-size: 6.625rem;
      block-size: 6.625rem;
      border-radius: 2rem;
      object-fit: cover;
    }

    & p {
      margin: 0.5625rem 0 0;
      color: var(--fg-muted);
      font-size: 0.8125rem;
    }
  }

  h1 {
    margin: 0;
    font-size: 2rem;
    font-weight: 450;
    letter-spacing: -0.03em;
    line-height: 2.125rem;
  }

  .numbers {
    display: grid;
    grid-template-columns: 1fr 1fr;
    margin-block-start: 1.1rem;
    border-radius: 2rem;
    background: var(--surface-raised);

    & p {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      block-size: 6.3rem;
      margin: 0;
      font-size: 3.125rem;
      font-weight: 400;
      letter-spacing: -0.06em;
      line-height: 1;
    }

    & p + p {
      border-radius: inherit;
      background: var(--mint);
    }

    & b {
      font-weight: inherit;
    }

    & .what {
      color: rgb(18 19 24 / 70%);
      font-size: 0.8125rem;
      font-weight: 400;
      letter-spacing: 0;
      line-height: 1.15;
    }
  }

  .hint {
    margin: 0 0 0.75rem;
    font-size: 0.8125rem;
    line-height: 1.15;
  }

  .skills {
    --accordion-rule: 0 solid;
    --accordion-title-size: 1.5rem;
    --accordion-title-weight: 450;
    --accordion-hover-decoration: none;
    --accordion-padding: 0.875rem;
    --accordion-content-color: rgb(18 19 24 / 70%);
    --accordion-icon-color: var(--fg);
    --accordion-icon-size: 2.0625rem;
    --accordion-duration: 250ms;
    --accordion-exit: 230ms;
    --accordion-ease: ease;
    --level-picker-height: 5.4rem;
    --level-picker-gap: 0.34rem;
    --level-picker-radius: 0.75rem;
    --level-picker-fg: var(--fg);

    & :global([data-slot="accordion"]) {
      display: grid;
      gap: 0.55rem;
    }

    & :global([data-slot="accordion-trigger"]) {
      letter-spacing: -0.035em;
      line-height: 1;
    }

    & :global([data-slot="accordion-icon"]) {
      box-sizing: border-box;
      padding: 0.5rem;
      border-radius: 99px;
      background: var(--level-picker-bg);
    }

    & :global([data-slot="level-picker-item"]) {
      padding-block: 0.8125rem 0.625rem;
      font-size: 0.875rem;
    }

    & :global([data-slot="level-picker-item"] > svg) {
      order: -1;
      font-size: 1.125rem;
      stroke-width: 1.2;
    }

    /* The answer is only cut, never faded. */
    & :global([data-slot="accordion-panel"]) {
      opacity: 1;
    }

    &
      :global(
        [data-slot="accordion-panel"]:is(
          [data-starting-style],
          [data-ending-style]
        )
      ) {
      transition-delay: 50ms, 0s, 0s;
    }

    & :global([data-slot="accordion-item"]) {
      --level-picker-bg: var(--lime-deep);
      --level-picker-on: #edfdc1;
      padding-inline: 1rem;
      border-radius: 1.75rem;
      background: var(--lime);
    }

    & :global([data-slot="accordion-item"]:nth-child(2)) {
      --level-picker-bg: var(--mint-deep);
      --level-picker-on: #bbf5e8;
      background: var(--mint);
    }

    & :global([data-slot="accordion-item"]:nth-child(3)) {
      --level-picker-bg: var(--surface);
      --level-picker-on: var(--lime);
      background: var(--surface-raised);
    }
  }
</style>
