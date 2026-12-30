<!-- @component How far each skill has come. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { MeterCard } from "@risinghq/ui/svelte/meter-card";
  import { ChevronRight, MessageCircle } from "lucide";

  import { club } from "../club.svelte.ts";
  import { LEVELS, SKILLS } from "../content.ts";
  import Heading from "../Heading.svelte";
  import Round from "../Round.svelte";

  const TONES = ["var(--marigold)", "var(--sky)", "var(--surface-raised)"];
  const TRACKS = ["", "", "--meter-card-track: #dcdbd6;"];
</script>

<div class="progress">
  <div class="top">
    <h1>Progress</h1>
    <Round
      icon={MessageCircle}
      label="Write to Tomás"
      onclick={() => club.go("chat")}
    />
  </div>

  <Heading
    title="Skill levels"
    action="Edit levels"
    icon={ChevronRight}
    onclick={() => club.go("profile")}
  />

  {#each SKILLS as skill, index (skill.value)}
    <MeterCard
      label={skill.name}
      value={Math.round((club.levels[skill.value] / LEVELS) * 100)}
      style="--meter-card-tone: {TONES[index]}; {TRACKS[index]}
        --meter-card-delay: {index * 40}ms"
    >
      {#snippet icon()}<Icon icon={skill.icon} />{/snippet}
    </MeterCard>
  {/each}

  <Heading
    title="Walking partners"
    action="Guide"
    onclick={() => club.go("coaching")}
  />
  <button type="button" class="partners" onclick={() => club.go("chat")}>
    <span class="faces">
      <Avatar name="Ines Salas" /><Avatar name="Tomás Rey" />
    </span>
    <span><strong>Ines and Tomás</strong>Saturday walk · Hut 02</span>
  </button>
</div>

<style>
  .progress {
    --meter-card-height: 7.5rem;
    --meter-card-fg: var(--fg);
    --radius-lg: 1.25rem;
    display: grid;
    gap: 0.5rem;
    padding: 0.25rem 1rem 1rem;
    font-size: 1rem;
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

  .partners {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    border: 0;
    border-radius: 1.25rem;
    background: var(--surface-raised);
    color: var(--fg-muted);
    font: inherit;
    font-size: 0.8125rem;
    text-align: start;
    cursor: pointer;

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    & strong {
      display: block;
      color: var(--fg);
      font-weight: 600;
    }
  }

  .faces {
    display: flex;

    & :global([data-slot="avatar"]) {
      background: var(--sky);
      color: var(--fg);
      box-shadow: 0 0 0 2px var(--surface-raised);
    }

    & :global([data-slot="avatar"] + [data-slot="avatar"]) {
      margin-inline-start: -0.625rem;
      background: var(--marigold);
    }
  }
</style>
