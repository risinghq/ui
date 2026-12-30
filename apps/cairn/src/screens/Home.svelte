<!-- @component The first place: today's walk and the way to start it. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Button } from "@risinghq/ui/svelte/button";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { ArrowUpRight, ChevronRight } from "lucide";

  import { club } from "../club.svelte.ts";
  import { TODAY, photo } from "../content.ts";

  let company = $state("alone");
  const people = $derived(
    company === "alone" ? ["Ines Salas"] : ["Ines Salas", "Tomás Rey"],
  );
</script>

<div class="home">
  <h1>Morning, Ines!<br />Boots on</h1>

  <button type="button" class="card" onclick={club.openToday}>
    <span class="picture" data-story={TODAY.value}>
      <img src={photo(TODAY.photo)} alt="" />
      <span class="caption">
        <strong>Meadow loop</strong>
        <span>25 minutes · Gate 02 · Easy</span>
        <span class="people">
          {#each people as name (name)}<Avatar {name} size="sm" />{/each}
        </span>
      </span>
    </span>
  </button>

  <Button
    variant="primary"
    size="lg"
    style="width: 100%"
    onclick={() => club.go("coaching")}
  >
    Start walking <Icon icon={ArrowUpRight} />
  </Button>

  <div class="row">
    <ChipPicker
      label="Company"
      bind:value={company}
      options={[
        { value: "alone", label: "Alone" },
        { value: "together", label: "Together" },
      ]}
    />
    <button type="button" class="on" onclick={() => club.go("progress")}>
      My skills <Icon icon={ChevronRight} />
    </button>
  </div>
</div>

<style>
  .home {
    --primary: var(--marigold);
    --primary-hover: #ffb71c;
    --on-primary: var(--fg);
    display: grid;
    grid-template-rows: auto minmax(16rem, 1fr) auto auto;
    gap: 1rem;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: 0.25rem 1rem 0.5rem;
  }

  h1 {
    margin: 0;
    font-size: 2.125rem;
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 1.02;
    text-transform: uppercase;
  }

  .card {
    display: grid;
    padding: 0.5rem;
    border: 0;
    border-radius: 1.75rem;
    background: var(--surface-raised);
    box-shadow:
      0 0.5rem 0 -0.125rem var(--surface),
      0 0.625rem 0 0 color-mix(in oklch, var(--fg) 12%, var(--surface));
    font: inherit;
    text-align: start;
    cursor: pointer;
    transition: scale 130ms var(--ease-out);
    -webkit-tap-highlight-color: transparent;

    &:active {
      scale: 0.96;
    }

    &:focus-visible {
      outline: 3px solid var(--fg);
      outline-offset: 3px;
    }
  }

  .picture {
    position: relative;
    display: grid;
    overflow: hidden;
    border-radius: 1.375rem;
    /* The words stay readable until the photo is there. */
    background: var(--fg);

    & img {
      position: absolute;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  .caption {
    position: relative;
    display: grid;
    align-content: end;
    gap: 0.25rem;
    padding: 1rem;
    background: linear-gradient(transparent 50%, rgb(0 0 0 / 70%));
    color: #fff;
    font-size: 0.875rem;

    & strong {
      font-size: 1.375rem;
      letter-spacing: -0.01em;
      text-transform: uppercase;
    }
  }

  .people {
    display: flex;
    gap: 0.125rem;
    min-block-size: 1.75rem;
    margin-block-start: 0.25rem;
    color: var(--fg);

    & :global([data-slot="avatar"]) {
      background: var(--sky);
    }
  }

  .row {
    --chip-picker-on: var(--fg);
    --chip-picker-on-fg: #fff;
    --chip-picker-padding: 0.625rem 1.125rem;
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
  }

  .on {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.625rem 1rem;
    border: 0;
    border-radius: 99px;
    background: var(--surface-raised);
    color: inherit;
    font: inherit;
    cursor: pointer;

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }
  }
</style>
