<!-- @component The member, and the levels they have passed. -->
<script lang="ts">
  import { Accordion } from "@risinghq/ui/svelte/accordion";
  import { LevelPicker } from "@risinghq/ui/svelte/level-picker";
  import { NumberRoll } from "@risinghq/ui/svelte/motifs";

  import { club } from "../club.svelte.ts";
  import { LEVELS, SKILLS, photo, type SkillName } from "../content.ts";
  import Heading from "../Heading.svelte";

  const twoDigits = (level: number) => String(level).padStart(2, "0");
</script>

{#snippet levels(skill: SkillName, name: string)}
  <p class="hint">Pick the highest level you have passed</p>
  <LevelPicker
    label={name}
    levels={LEVELS}
    format={twoDigits}
    bind:value={club.levels[skill]}
  />
{/snippet}
{#snippet climbing()}{@render levels("climbing", "Climbing")}{/snippet}
{#snippet maps()}{@render levels("maps", "Map reading")}{/snippet}
{#snippet pace()}{@render levels("pace", "Pace")}{/snippet}

<div class="profile">
  <div class="who">
    <img src={photo("shed")} alt="A green bicycle beside a wooden shed" />
    <div>
      <h1>Ines<br />Salas</h1>
      <p>Day hiker · Club member</p>
    </div>
  </div>

  <div class="numbers">
    <p>
      <NumberRoll value={club.passed} />
      <span class="what">Levels<br />passed</span>
    </p>
    <p><b>86</b> <span class="what">Routes<br />finished %</span></p>
  </div>

  <Heading
    title="My skills"
    action="Progress"
    onclick={() => club.go("progress")}
  />

  <div class="skills">
    <Accordion
      defaultValue={["climbing"]}
      items={[
        { value: "climbing", title: SKILLS[0]!.name, content: climbing },
        { value: "maps", title: SKILLS[1]!.name, content: maps },
        { value: "pace", title: SKILLS[2]!.name, content: pace },
      ]}
    />
  </div>
</div>

<style>
  .profile {
    display: grid;
    gap: 1rem;
    padding: 0.25rem 1rem 1rem;
  }

  .who {
    display: flex;
    align-items: center;
    gap: 1rem;

    & img {
      inline-size: 6.5rem;
      block-size: 6.5rem;
      border-radius: 1.25rem;
      object-fit: cover;
      object-position: 80% 50%;
    }

    & p {
      margin: 0.375rem 0 0;
      color: var(--fg-muted);
      font-size: 0.8125rem;
    }
  }

  h1 {
    margin: 0;
    font-size: 2rem;
    font-weight: 500;
    letter-spacing: -0.03em;
    line-height: 1.05;
  }

  .numbers {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-radius: 1.5rem;
    background: var(--surface-raised);

    & p {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.625rem;
      margin: 0;
      padding-block: 1.25rem;
      font-size: 3.25rem;
      letter-spacing: -0.05em;
      line-height: 1;
    }

    & p + p {
      border-radius: inherit;
      background: var(--sky);
    }

    & b {
      font-weight: inherit;
    }

    & .what {
      font-size: 0.75rem;
      letter-spacing: 0;
      line-height: 1.2;
    }
  }

  .hint {
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
  }

  .skills {
    --accordion-rule: 0 solid;
    --accordion-title-size: 1.375rem;
    --accordion-title-weight: 500;
    --accordion-hover-decoration: none;
    --accordion-content-color: var(--fg);
    --accordion-icon-color: var(--fg);
    --accordion-duration: 340ms;
    --accordion-exit: 300ms;
    --level-picker-height: 5.25rem;

    & :global([data-slot="accordion"]) {
      display: grid;
      gap: 0.5rem;
    }

    & :global([data-slot="accordion-item"]) {
      --_tone: var(--marigold);
      --level-picker-bg: color-mix(in oklch, var(--fg) 10%, var(--_tone));
      --level-picker-on: color-mix(in oklch, #fff 55%, var(--_tone));
      padding-inline: 1rem;
      border-radius: 1.25rem;
      background: var(--_tone);
    }

    & :global([data-slot="accordion-item"]:nth-child(2)) {
      --_tone: var(--sky);
    }

    & :global([data-slot="accordion-item"]:nth-child(3)) {
      --_tone: var(--surface-raised);
      --level-picker-on: var(--marigold);
    }
  }
</style>
