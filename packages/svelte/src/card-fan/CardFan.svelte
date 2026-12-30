<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/card-fan.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { cardFan } from "@risinghq/ui/card-fan";

  import {
    createMemo,
    createSignal,
    createEffect,
    ref,
  } from "../part.svelte.ts";
  import type { FanCard, CardFanProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/card-fan.css";

  const props: CardFanProps = $props();

  const cards = createMemo(() => props.cards);
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? cardFan(el) : undefined));
</script>

{#snippet face(card: FanCard)}<span data-slot="card-fan-card"
    >{@render card.content()}</span
  >{/snippet}
<div
  data-slot="card-fan"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
>
  <ul data-slot="card-fan-deck" style:--count={cards().length}>
    {#each cards() as card, i (card)}<li
        data-slot="card-fan-item"
        style:--index={i}
      >
        {#if card.href}<a
            data-slot="card-fan-link"
            aria-label={card.label}
            href={card.href}
            draggable="false"
            onclick={() => props.onSelect?.(card)}>{@render face(card)}</a
          >{:else}<button
            type="button"
            data-slot="card-fan-link"
            aria-label={card.label}
            onclick={() => props.onSelect?.(card)}>{@render face(card)}</button
          >{/if}<span data-slot="card-fan-label" aria-hidden="true"
          >{card.label}</span
        >
      </li>{/each}
  </ul>
  <p data-slot="card-fan-caption" aria-hidden="true">{props.label}</p>
</div>
