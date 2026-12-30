<!-- @component Books a night in one of the club's huts. Nothing is sent. -->
<script lang="ts">
  import { Button } from "@risinghq/ui/svelte/button";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { NumberRoll } from "@risinghq/ui/svelte/motifs";
  import { CalendarDays, ChevronLeft, ChevronRight } from "lucide";

  import { club } from "../club.svelte.ts";
  import { ARRIVALS, DAYS, HUTS, WEEKEND, photo } from "../content.ts";
  import Round from "../Round.svelte";

  const PRICE = {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  } as const;

  let hut = $state("01");
  let day = $state<string>();
  let time = $state<string>();

  const chosen = $derived(HUTS.find(({ value }) => value === hut)!);
  const date = $derived(DAYS.find(({ value }) => value === day));
  const ready = $derived(Boolean(date && time));
  const total = $derived(chosen.weekday + (date?.weekend ? WEEKEND : 0));

  function save() {
    club.nights += 1;
    day = undefined;
    time = undefined;
  }
</script>

{#snippet tile(number: number, name: string)}
  <span class="day"><b>{number}</b>{name}</span>
{/snippet}
{#snippet wed()}{@render tile(30, "Wed")}{/snippet}
{#snippet thu()}{@render tile(31, "Thu")}{/snippet}
{#snippet fri()}{@render tile(1, "Fri")}{/snippet}
{#snippet sat()}{@render tile(2, "Sat")}{/snippet}
{#snippet sun()}{@render tile(3, "Sun")}{/snippet}

<div class="book">
  <img src={photo("shed")} alt="" />

  <header>
    <Round
      icon={ChevronLeft}
      label="Back"
      onclick={() => (club.booking = false)}
    />
    <div class="title">
      <p>Cairn club</p>
      <h1>Book a hut</h1>
    </div>
    <div class="huts">
      <ChipPicker label="Hut" fill bind:value={hut} options={HUTS} />
    </div>
  </header>

  <section class="sheet">
    <div class="line">
      <h2>{chosen.label}</h2>
      <span class="tag">{chosen.about}</span>
    </div>

    <div class="line">
      <h3>Night of</h3>
      <span>{date?.long ?? "Pick a day"}</span>
    </div>
    <div class="days">
      <ChipPicker
        label="Night"
        fill
        value={day ?? ""}
        onValueChange={(picked) => (day = picked)}
        options={[
          { value: "wed", label: "Wednesday 30", content: wed },
          { value: "thu", label: "Thursday 31", content: thu },
          { value: "fri", label: "Friday 1", content: fri },
          { value: "sat", label: "Saturday 2", content: sat },
          { value: "sun", label: "Sunday 3", content: sun },
        ]}
      />
    </div>

    <div class="line">
      <h3>Arrival</h3>
      <span>Key at the gate</span>
    </div>
    <ChipPicker
      label="Arrival"
      fill
      value={time ?? ""}
      onValueChange={(picked) => (time = picked)}
      options={ARRIVALS}
    />

    <div class="line pay">
      <p>
        Total
        <strong>
          {#if ready}<NumberRoll value={total} format={PRICE} />{:else}—{/if}
        </strong>
      </p>
      <Button variant="primary" size="lg" disabled={!ready} onclick={save}>
        Save the night <Icon icon={ChevronRight} />
      </Button>
    </div>

    <p class="nights" aria-live="polite">
      <Icon icon={CalendarDays} /> My nights · {club.nights}
    </p>
    <small>A demo. Nothing is booked or paid.</small>
  </section>
</div>

<style>
  .book {
    position: relative;
    display: grid;
    grid-template-rows: 1fr auto;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: 0 0.5rem 0.5rem;
    isolation: isolate;

    & > img {
      position: absolute;
      inset: 0;
      z-index: -1;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
      filter: brightness(0.55);
    }
  }

  header {
    display: grid;
    grid-template-rows: auto 1fr auto;
    padding: 1rem 0.5rem 0.75rem;
    color: #fff;
  }

  .title {
    display: grid;
    align-content: center;
    gap: 0.25rem;
    text-align: center;

    & p {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
    }
  }

  h1 {
    margin: 0;
    font-size: 2.75rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }

  .huts {
    --chip-picker-bg: rgb(20 26 24 / 75%);
    --chip-picker-fg: #fff;
    --chip-picker-padding: 0.75rem 0.25rem;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .sheet {
    --chip-picker-bg: var(--surface);
    --chip-picker-padding: 0.75rem 0.25rem;
    display: grid;
    gap: 0.75rem;
    padding: 1.25rem 1.25rem 1rem;
    border-radius: 1.75rem;
    background: var(--surface-raised);
    font-size: 0.875rem;

    @media (prefers-reduced-motion: no-preference) {
      transition: translate 300ms var(--ease-out);

      @starting-style {
        translate: 0 10%;
      }
    }
  }

  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--fg-muted);
  }

  h2,
  h3 {
    margin: 0;
    color: var(--fg);
    font-weight: 600;
  }

  h2 {
    font-size: 1.375rem;
    letter-spacing: -0.02em;
  }

  h3 {
    font-size: 0.875rem;
  }

  .tag {
    padding: 0.375rem 0.75rem;
    border-radius: 99px;
    background: var(--surface);
    color: var(--fg);
    font-size: 0.75rem;
  }

  .days {
    --chip-picker-radius: 0.875rem;
    --chip-picker-padding: 0.75rem 0;
  }

  .day {
    display: grid;
    gap: 0.25rem;
    font-size: 0.75rem;

    & b {
      font-size: 1.25rem;
      line-height: 1;
    }
  }

  .pay {
    --primary: var(--fg);
    --primary-hover: #2c332f;
    --on-primary: #fff;
    margin-block-start: 0.25rem;

    & p {
      margin: 0;
    }

    & strong {
      display: block;
      color: var(--fg);
      font-size: 1.75rem;
      line-height: 1.2;
    }
  }

  .nights {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin: 0;
  }

  small {
    color: var(--fg-muted);
    font-size: 0.6875rem;
    text-align: center;
  }
</style>
