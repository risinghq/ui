<!-- @component How far each stroke has come. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { MeterCard } from "@risinghq/ui/svelte/meter-card";
  import { ChevronRight, MessageCircleMore } from "lucide";

  import { club } from "../club.svelte.ts";
  import { LEVELS, SKILLS, photo } from "../content.ts";
  import Heading from "../Heading.svelte";
  import Round from "../Round.svelte";
  import Title from "../Title.svelte";

  const LOOKS = [
    { tone: "var(--lime)", track: "#e2eecc" },
    { tone: "var(--mint)", track: "#cfeae9" },
    { tone: "var(--surface-raised)", track: "#dbdfe5" },
  ];
</script>

<div class="progress">
  <Title title="Progress">
    <Round
      icon={MessageCircleMore}
      label="Message Coach Leo"
      onclick={() => club.go("chat")}
    />
  </Title>

  <Heading
    title="Skill levels"
    action="Edit levels"
    icon={ChevronRight}
    onclick={() => club.go("profile")}
  />

  <div class="meters">
    {#each SKILLS as skill, index (skill.value)}
      <MeterCard
        label={skill.name}
        value={Math.round((club.levels[skill.value] / LEVELS) * 100)}
        style="--meter-card-tone: {LOOKS[index]!.tone};
          --meter-card-track: {LOOKS[index]!.track};
          --meter-card-delay: {index * 40}ms"
      >
        {#snippet icon()}<Icon icon={skill.icon} />{/snippet}
      </MeterCard>
    {/each}
  </div>

  <Heading
    title="Training partners"
    action="Coach"
    onclick={() => club.go("coaching")}
  />
  <button type="button" class="partners" onclick={() => club.go("chat")}>
    <span class="faces">
      <Avatar name="Mia Brooks" src={photo("mia")} />
      <Avatar name="Leo" src={photo("leo")} />
    </span>
    <span><strong>Mia &amp; Leo</strong>Weekly practice · Court 2</span>
  </button>
</div>

<style>
  .progress {
    padding: 0.875rem var(--side) 1rem;

    & > :global(header) {
      margin-block: 1.5625rem 0.875rem;
    }

    & > :global(.meters + header) {
      margin-block: 0.75rem 0.9375rem;
    }
  }

  .meters {
    --meter-card-height: 7.6875rem;
    --meter-card-fg: var(--fg);
    --meter-card-least: 50%;
    --radius-lg: 1.625rem;
    display: grid;
    gap: 0.75rem;
    font-size: 1.4375rem;
    font-weight: 450;
    letter-spacing: -0.035em;

    & :global([data-slot="meter-card-fill"]) {
      padding: 1rem 0.875rem 1rem 1rem;
    }

    & :global([data-slot="meter-card-value"]) {
      font-size: 2.5rem;
      letter-spacing: -0.05em;
    }

    & :global([data-slot="meter-card-icon"] svg) {
      stroke-width: 1.6;
    }
  }

  .partners {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 4.7rem;
    padding: 0 1rem;
    border: 0;
    border-radius: 1.5rem;
    background: var(--surface-raised);
    color: var(--fg-muted);
    font: inherit;
    font-size: 0.8125rem;
    line-height: 1.55;
    text-align: start;
    cursor: pointer;

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    & strong {
      display: block;
      color: var(--fg);
      font-size: 0.875rem;
      font-weight: 600;
    }
  }

  .faces {
    display: flex;

    & :global([data-slot="avatar"]) {
      inline-size: 2.625rem;
      block-size: 2.625rem;
      box-shadow: 0 0 0 2px var(--surface-raised);
    }

    & :global([data-slot="avatar"] + [data-slot="avatar"]) {
      margin-inline-start: -0.5rem;
    }
  }
</style>
