<!-- @component Books an hour on one of the club's courts. Nothing is sent. -->
<script lang="ts">
  import { Button } from "@risinghq/ui/svelte/button";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { Calendar, ChevronLeft, ChevronRight } from "lucide";

  import { club } from "../club.svelte.ts";
  import { COURTS, DAYS, TIMES } from "../content.ts";
  import CourtLines from "../CourtLines.svelte";
  import Round from "../Round.svelte";

  let court = $state<string>();
  let day = $state<string>();
  let time = $state<string>();

  const chosen = $derived(COURTS.find(({ value }) => value === court));
  const date = $derived(DAYS.find(({ value }) => value === day));
  const ready = $derived(Boolean(chosen && date && time));

  function save() {
    club.sessions += 1;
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
  <CourtLines />

  <header>
    <Round
      icon={ChevronLeft}
      label="Back"
      onclick={() => (club.booking = false)}
    />
    <div class="title">
      <p>Volley club</p>
      <h1>Book a court</h1>
    </div>
    <div class="courts">
      <ChipPicker
        label="Court"
        fill
        value={court ?? ""}
        onValueChange={(picked) => (court = picked)}
        options={COURTS}
      />
    </div>
  </header>

  <section class="sheet">
    <div class="line name">
      <h2>{chosen?.label ?? "Choose a court"}</h2>
      {#if chosen}<span class="tag">{chosen.about}</span>{/if}
    </div>

    <div class="line">
      <h3>Reservation date</h3>
      <span>{date?.long ?? "Select a date"}</span>
    </div>
    <div class="days">
      <ChipPicker
        label="Date"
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
      <h3>Start time</h3>
      <span>60 minutes</span>
    </div>
    <div class="times">
      <ChipPicker
        label="Start time"
        fill
        value={time ?? ""}
        onValueChange={(picked) => (time = picked)}
        options={TIMES}
      />
    </div>

    <div class="line pay">
      <p>
        Session total
        <strong>
          {ready ? `$${chosen!.price}` : "—"}
        </strong>
      </p>
      <Button variant="primary" size="lg" disabled={!ready} onclick={save}>
        Save session
        {#if ready}<Icon icon={ChevronRight} />{/if}
      </Button>
    </div>

    <p class="schedule" aria-live="polite">
      <Icon icon={Calendar} /> My schedule · {club.sessions}
    </p>
    <small>Demo only · No payment or live booking</small>
  </section>
</div>

<style>
  .book {
    position: relative;
    display: grid;
    grid-template-rows: 21.46rem 1fr;
    box-sizing: border-box;
    min-block-size: 100%;
    padding: 0 0.55rem 1.05rem;
    isolation: isolate;
  }

  header {
    position: relative;
    display: grid;
    align-content: end;
    padding: 0 0.3rem 1.125rem;
    color: #fff;

    & > :global(.round) {
      position: absolute;
      inset: 3.4rem auto auto 0.625rem;
    }
  }

  .title {
    display: grid;
    margin-block-end: 5.4rem;
    text-align: center;

    & p {
      margin: 0;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.25em;
      line-height: 1;
      text-transform: uppercase;
    }
  }

  h1 {
    margin: 0;
    font-size: 2.875rem;
    font-weight: 600;
    letter-spacing: -0.045em;
    line-height: 3.25rem;
    text-shadow: 0 4px 12px rgb(10 40 25 / 35%);
  }

  .courts {
    --chip-picker-bg: #1b4536;
    --chip-picker-fg: #fff;
    --chip-picker-gap: 0.53rem;
    --chip-picker-padding: 0.625rem 0.25rem;
    font-size: 0.875rem;
    font-weight: 500;
    line-height: 1.27rem;
  }

  .sheet {
    --chip-picker-bg: var(--tile);
    --chip-picker-gap: 0.5rem;
    box-sizing: border-box;
    padding: 1.4375rem 1.1875rem 1rem;
    border-radius: 2.125rem;
    background: var(--surface-raised);
    font-size: 0.8125rem;

    @media (prefers-reduced-motion: no-preference) {
      transition:
        opacity 250ms 50ms var(--ease-out),
        translate 300ms 60ms var(--ease-out);

      @starting-style {
        opacity: 0;
        translate: 0 0.625rem;
      }
    }
  }

  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-block-size: 1.25rem;
    color: var(--fg-muted);
  }

  .name {
    min-block-size: 1.875rem;
    margin-block-end: 1.5rem;
  }

  h2,
  h3 {
    margin: 0;
    color: var(--fg);
    font-weight: 600;
  }

  h2 {
    font-size: 1.4375rem;
    font-weight: 600;
    letter-spacing: -0.05em;
  }

  h3 {
    font-size: 0.875rem;
  }

  .tag {
    padding: 0.375rem 0.625rem;
    border-radius: 99px;
    background: #e9eff1;
    color: var(--fg);
    font-size: 0.725rem;
    line-height: 1.125rem;
  }

  .days {
    --chip-picker-radius: 1rem;
    --chip-picker-padding: 1.125rem 0 0.9375rem;
    margin-block: 0.8125rem 1.125rem;

    & :global([data-slot="chip-picker-item"]) {
      box-shadow: var(--lift);
    }
  }

  .day {
    display: grid;
    gap: 0.75rem;
    font-size: 0.75rem;
    line-height: 1rem;

    & b {
      font-size: 1.375rem;
      font-weight: 600;
      letter-spacing: -0.04em;
    }
  }

  .times {
    --chip-picker-padding: 0.625rem 0.25rem;
    margin-block: 0.8125rem 1.5rem;
    font-weight: 600;
    line-height: 1.3125rem;

    & :global([data-slot="chip-picker-item"]) {
      box-shadow: var(--lift);
    }
  }

  .pay {
    --primary: var(--fg);
    --primary-hover: #2a2c33;
    --on-primary: #fff;
    min-block-size: 3.17rem;

    & p {
      margin: 0;
    }

    & strong {
      display: block;
      min-block-size: 2rem;
      color: var(--fg);
      font-size: 1.75rem;
      font-weight: 600;
      letter-spacing: -0.04em;
      line-height: 2rem;
    }

    & :global([data-slot="button"]) {
      block-size: 3.17rem;
      padding-inline: 1.25rem;
      font-size: 0.875rem;
      font-weight: 600;
    }

    & :global([data-slot="button"] svg) {
      inline-size: 1.25rem;
      block-size: 1.25rem;
    }

    & :global([data-slot="button"]:disabled) {
      border-color: transparent;
      background: #e1e7eb;
      color: #747a82;
      opacity: 1;
    }
  }

  .schedule {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.625rem;
    margin: 0.9375rem 0;
    font-size: 0.875rem;
    line-height: 1.25rem;

    & :global(svg) {
      font-size: 1.25rem;
      stroke-width: 1.75;
    }
  }

  small {
    display: block;
    color: var(--fg-muted);
    font-size: 0.65rem;
    text-align: center;
  }
</style>
