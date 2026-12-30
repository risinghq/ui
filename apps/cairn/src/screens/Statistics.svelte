<!-- @component What was walked, by the hour or by the day. -->
<script lang="ts">
  import { BarPicker } from "@risinghq/ui/svelte/bar-picker";
  import { NumberRoll } from "@risinghq/ui/svelte/motifs";
  import { Select } from "@risinghq/ui/svelte/select";
  import { MessageCircle } from "lucide";

  import { club } from "../club.svelte.ts";
  import { WALKED, type Period } from "../content.ts";
  import Round from "../Round.svelte";

  let period = $state<Period>("today");
  let picked = $state(WALKED.today.best);

  const walked = $derived(WALKED[period]);
  const most = $derived(Math.max(...walked.steps));
  const total = $derived(walked.steps.reduce((sum, steps) => sum + steps, 0));
  // Named by its place, so a bar grows from one period into the other.
  const bars = $derived(
    walked.steps.map((amount, index) => ({
      value: String(index),
      label: walked.labels[index]!,
      amount,
    })),
  );

  function show(next: string | null) {
    period = next as Period;
    picked = WALKED[period].best;
  }
</script>

<div class="stats">
  <div class="top">
    <h1>Statistics</h1>
    <Round
      icon={MessageCircle}
      label="Write to Tomás"
      onclick={() => club.go("chat")}
    />
  </div>

  <section class="steps">
    <div class="top">
      <h2>Steps, in hundreds</h2>
      <div class="period">
        <Select
          aria-label="Period"
          value={period}
          onValueChange={show}
          options={[
            { value: "today", label: "Today" },
            { value: "week", label: "Week" },
          ]}
        />
      </div>
    </div>
    <p class="now">
      <NumberRoll value={walked.steps[picked]!} />
      <span>
        {walked.labels[picked]} · {walked.steps[picked] === most
          ? "Your best"
          : "On your way"}
      </span>
    </p>
    <BarPicker
      label="Steps"
      {bars}
      value={String(picked)}
      onValueChange={(value) => (picked = Number(value))}
    />
  </section>

  <div class="ways">
    <button type="button" class="dark" onclick={() => club.go("progress")}>
      Goals
    </button>
    <button type="button" onclick={() => club.go("profile")}>Levels</button>
    <button type="button" class="warm" onclick={() => club.go("chat")}>
      Ask Tomás
    </button>
  </div>

  <div class="figures">
    <p><NumberRoll value={total} /> <span>In all</span></p>
    <p>86% <span>Of the goal</span></p>
    <p><NumberRoll value={most} /> <span>Best</span></p>
  </div>
</div>

<style>
  .stats {
    display: grid;
    gap: 0.75rem;
    padding: 0.25rem 1rem 1rem;
  }

  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  h1,
  h2,
  p {
    margin: 0;
  }

  h1 {
    font-size: 2rem;
    font-weight: 500;
    letter-spacing: -0.03em;
  }

  h2 {
    font-size: 1.25rem;
    font-weight: 500;
    letter-spacing: -0.02em;
  }

  .steps {
    --bar-picker-bg: color-mix(in oklch, #fff 50%, var(--sky));
    --bar-picker-height: 11rem;
    --bar-picker-radius: 0.625rem;
    --bar-picker-gap: 0.3125rem;
    display: grid;
    gap: 0.75rem;
    padding: 1rem;
    border-radius: 1.5rem;
    background: var(--sky);
  }

  .period {
    --control-radius: 99px;
    flex: none;
    inline-size: 6rem;
  }

  .now {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    font-size: 3rem;
    letter-spacing: -0.05em;
    line-height: 1;

    & > span:last-child {
      font-size: 0.8125rem;
      letter-spacing: 0;
    }
  }

  .ways {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.5rem;

    & button {
      min-block-size: 2.5rem;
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

    & .warm {
      background: var(--marigold);
    }
  }

  .figures {
    display: flex;
    justify-content: space-between;
    padding: 1.125rem;
    border-radius: 1.5rem;
    background: var(--surface-raised);

    & p {
      font-size: 2rem;
      letter-spacing: -0.04em;
      line-height: 1.1;
    }

    & p > span:last-child {
      display: block;
      color: var(--fg-muted);
      font-size: 0.8125rem;
      letter-spacing: 0;
    }
  }
</style>
