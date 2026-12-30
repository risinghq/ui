<!-- @component The first place: today's practice and the way to start it. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Button } from "@risinghq/ui/svelte/button";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { ArrowUpRight, ChevronRight } from "lucide";

  import Ball from "../Ball.svelte";
  import { club } from "../club.svelte.ts";
  import { photo } from "../content.ts";

  let game = $state("singles");
</script>

<div class="home">
  <h1>Hey, Mia!<br />Court time<Ball /></h1>

  <button type="button" class="card" onclick={() => club.read("forehand")}>
    <span class="picture" data-today>
      <img src={photo("forehand")} alt="" />
      <span class="caption">
        <strong>Forehand precision</strong>
        <span>25 minutes · Court 02 · Intermediate</span>
        <span class="people">
          <Avatar name="Mia Brooks" src={photo("mia")} />
          <Avatar name="Leo" src={photo("leo")} />
        </span>
      </span>
    </span>
  </button>

  <Button
    variant="primary"
    size="lg"
    class="start"
    onclick={() => club.go("coaching")}
  >
    Start practice <Icon icon={ArrowUpRight} />
  </Button>

  <div class="row">
    <ChipPicker
      label="Game"
      bind:value={game}
      options={[
        { value: "singles", label: "Singles" },
        { value: "doubles", label: "Doubles" },
      ]}
    />
    <button type="button" class="on" onclick={() => club.go("progress")}>
      My drills <Icon icon={ChevronRight} />
    </button>
  </div>
</div>

<style>
  .home {
    display: grid;
    grid-template-rows: auto minmax(16rem, 1fr) auto auto;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: 1rem var(--side) 1.5625rem;

    & :global(.start) {
      inline-size: 100%;
      block-size: 3.5rem;
      margin-block-start: 1.975rem;
      box-shadow: 0 6px 14px rgb(140 190 30 / 14%);
      font-size: 0.9625rem;
      font-weight: 600;
      gap: 0.75rem;
    }

    & :global(.start svg) {
      inline-size: 1.125rem;
      block-size: 1.125rem;
    }
  }

  h1 {
    display: block;
    margin: 0 0 1rem 0.25rem;
    font-family: var(--font-dm-italic);
    font-size: 2.25rem;
    font-style: italic;
    font-weight: 800;
    letter-spacing: -0.045em;
    line-height: 2.3125rem;
    text-transform: uppercase;

    & :global(svg) {
      display: inline-block;
      margin-inline-start: 0.25rem;
      font-size: 1.625rem;
      vertical-align: -0.2em;
    }
  }

  /* Two more cards look out from under it. */
  .card {
    display: grid;
    padding: 0.5rem;
    border: 0;
    border-radius: 2.125rem;
    background: var(--surface-raised);
    box-shadow:
      0 1rem 0 -0.5rem #d4d8de,
      0 1.9375rem 0 -0.9375rem #e0e4e8;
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
    border-radius: 1.625rem;
    /* The words stay readable until the photo is there. */
    background: #14251c;

    & > img {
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
    padding: 0.9375rem;
    color: #fff;
    font-size: 0.79rem;

    & strong {
      font-size: 1.385rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.5;
      text-transform: uppercase;
    }
  }

  .people {
    display: flex;
    margin-block-start: 0.5625rem;

    & :global([data-slot="avatar"]) {
      inline-size: 1.875rem;
      block-size: 1.875rem;
      border: 1.5px solid #fff;
    }

    & :global([data-slot="avatar"] + [data-slot="avatar"]) {
      margin-inline-start: -0.4rem;
    }
  }

  .row {
    --chip-picker-on: var(--fg);
    --chip-picker-on-fg: #fff;
    --chip-picker-padding: 0.6875rem 0.875rem;
    --chip-picker-gap: 3.25rem;
    display: flex;
    justify-content: space-between;
    margin-block-start: 1.4375rem;
    font-size: 0.8125rem;
    line-height: 1.25rem;
  }

  .on {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.6875rem 0.9375rem 0.6875rem 0.875rem;
    border: 0;
    border-radius: 99px;
    background: var(--surface-raised);
    color: inherit;
    font: inherit;
    cursor: pointer;

    & :global(svg) {
      font-size: 1.125rem;
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }
  }
</style>
