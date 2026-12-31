<!-- @component The shots that landed, by the hour or by the day. -->
<script lang="ts">
  import { BarPicker } from "@risinghq/ui/svelte/bar-picker";
  import { MessageCircleMore } from "lucide";

  import { club } from "../club.svelte.ts";
  import { LANDED, type Period } from "../content.ts";
  import Round from "../Round.svelte";
  import Title from "../Title.svelte";

  let period = $state<Period>("today");
  let picked = $state("3");

  const landed = $derived(LANDED[period]);
  const most = $derived(Math.max(...landed.shots));
  const total = $derived(landed.shots.reduce((sum, shots) => sum + shots, 0));
  const shots = $derived(landed.shots[Number(picked)]!);
  // Named by its place, so a bar grows from one period into the other.
  const bars = $derived(
    landed.shots.map((amount, index) => ({
      value: String(index),
      label: landed.labels[index]!,
      amount,
    })),
  );
</script>

<div class="stats">
  <Title title="Statistics">
    <Round
      icon={MessageCircleMore}
      label="Message Coach Leo"
      onclick={() => club.go("chat")}
    />
  </Title>

  <section class="shots">
    <div class="top">
      <h2>Shots landed</h2>
      <select aria-label="Period" bind:value={period}>
        <option value="today">Today</option>
        <option value="week">Week</option>
      </select>
    </div>
    <p class="now">
      {shots}
      <span>
        {landed.labels[Number(picked)]} · {shots === most
          ? "Personal peak"
          : "On target"}
      </span>
    </p>
    <BarPicker label="Shots" {bars} bind:value={picked} />
  </section>

  <div class="ways">
    <button type="button" class="dark" onclick={() => club.go("progress")}>
      Goals
    </button>
    <button type="button" onclick={() => club.go("profile")}>Levels</button>
    <button type="button" class="lime" onclick={() => club.go("chat")}>
      Ask Leo
    </button>
  </div>

  <div class="figures">
    <p>{total} <span>Shots in</span></p>
    <p>86% <span>Accuracy</span></p>
    <p>{most} <span>Best run</span></p>
  </div>
</div>

<style>
  .stats {
    padding: 0.875rem var(--side) 1rem;
  }

  h2,
  p {
    margin: 0;
  }

  h2 {
    font-size: 1.4375rem;
    font-weight: 450;
    letter-spacing: -0.045em;
  }

  .shots {
    --bar-picker-bg: #bbf5e8;
    --bar-picker-height: 12.125rem;
    --bar-picker-radius: 0.75rem;
    --bar-picker-gap: 0.34rem;
    --bar-picker-cap: 2.5rem;
    --bar-picker-cap-gap: 0.375rem;
    margin-block-start: 1.5rem;
    padding: 1.1875rem 0.95rem 0.95rem;
    border-radius: 1.875rem;
    background: var(--mint);

    & :global([data-slot="bar-picker-cap"]) {
      font-size: 0.875rem;
      font-weight: 600;
    }

    & :global([data-slot="bar-picker-label"]) {
      font-size: 0.71875rem;
      letter-spacing: -0.02em;
    }
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  select {
    appearance: none;
    field-sizing: content;
    box-sizing: border-box;
    block-size: 2.625rem;
    padding: 0 2.125rem 0 1.25rem;
    border: 0;
    border-radius: 99px;
    background: var(--surface-raised)
      url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' fill='none' stroke='%23121318' stroke-width='1.2'%3E%3Cpath d='M.8 2.6 4 5.6l3.2-3'/%3E%3C/svg%3E")
      right 1.25rem center / 0.4375rem no-repeat;
    color: inherit;
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;

    @media (pointer: coarse) {
      font-size: 1rem;
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }
  }

  .now {
    display: flex;
    align-items: baseline;
    gap: 0.625rem;
    margin-block: 1.4375rem 2.125rem;
    font-size: 2.875rem;
    letter-spacing: -0.06em;
    line-height: 1;

    & > span:last-child {
      color: #1f4f4b;
      font-size: 0.8125rem;
      letter-spacing: 0;
    }
  }

  .ways {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.55rem;
    margin-block: 0.85rem 0.8rem;

    & button {
      block-size: 2.625rem;
      padding: 0;
      border: 0;
      border-radius: 99px;
      background: var(--surface-raised);
      color: var(--fg);
      font: inherit;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;

      &:focus-visible {
        outline: none;
        box-shadow: var(--focus-ring);
      }
    }

    & .dark {
      background: var(--fg);
      color: #fff;
    }

    & .lime {
      background: var(--lime);
    }
  }

  .figures {
    display: flex;
    justify-content: space-between;
    padding: 1.75rem 1.1875rem 1.4375rem;
    border-radius: 1.625rem;
    background: var(--surface-raised);

    & p {
      font-size: 2.1875rem;
      font-weight: 400;
      letter-spacing: -0.06em;
      line-height: 1.1;
    }

    & p > span:last-child {
      display: block;
      margin-block-start: 0.5rem;
      color: var(--fg-muted);
      font-size: 0.8125rem;
      font-weight: 400;
      letter-spacing: 0;
    }
  }
</style>
