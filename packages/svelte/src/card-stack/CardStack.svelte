<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/card-stack.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type Throw, cardStack } from "@risinghq/ui/card-stack";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.svelte.ts";
  import type { CardStackProps } from "./shared.ts";

  import "@risinghq/ui/theme/card-stack.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: CardStackProps = $props();
  const partProps = withBound<CardStackProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));
  const top = createMemo(() => {
    const value = partProps.value ?? own();
    return Math.max(
      partProps.cards.findIndex((card) => card.value === value),
      0,
    );
  });
  const depthOf = (index: number) =>
    (index - top() + partProps.cards.length) % partProps.cards.length;

  const onThrow = (direction: Throw) => {
    const thrown = partProps.cards[top()];
    const next = partProps.cards[(top() + 1) % partProps.cards.length];
    setOwn(next.value);
    partProps.onThrow?.(thrown.value, direction);
    partProps.onValueChange?.(next.value);
  };
  createEffect(root, (el) =>
    el ? cardStack(el, () => ({ onThrow })) : undefined,
  );
</script>

<div
  data-slot="card-stack"
  role="group"
  aria-label={partProps.label}
  aria-keyshortcuts="ArrowLeft ArrowRight"
  tabindex={0}
  class={partProps.class}
  style={css(partProps.style)}
  {@attach ref(setRoot)}
>
  {#each partProps.cards as card, index (card.value)}<div
      data-slot="card-stack-card"
      data-top={depthOf(index) === 0 ? "" : undefined}
      inert={depthOf(index) !== 0}
      style:--stack-depth={depthOf(index)}
    >
      {@render card.content()}
    </div>{/each}
</div>
