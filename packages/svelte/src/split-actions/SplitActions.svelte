<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/split-actions.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { splitActions } from "@risinghq/ui/split-actions";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Cross from "./Cross.svelte";
  import type { SplitAction, SplitActionsProps } from "./shared.ts";

  import "@risinghq/ui/theme/split-actions.css";

  const props: SplitActionsProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(root, (el) => (el ? splitActions(el, work) : undefined));
</script>

{#snippet Back()}<button
    type="button"
    data-slot="split-actions-back"
    aria-label={props.backLabel ?? words.back}><Cross></Cross></button
  >{/snippet}{#snippet Options(row: {
  of: SplitAction;
})}{#each row.of.options as option (option.value)}<button
      type="button"
      data-slot="split-actions-option"
      data-value={option.value}
      >{@render option.icon?.()}<span>{option.label}</span></button
    >{/each}{/snippet}<span
  data-slot="split-actions"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
  ><svg data-slot="split-actions-picture" aria-hidden="true"
    ><path data-slot="split-actions-shell"></path></svg
  ><span data-slot="split-actions-row" data-of="rest"
    >{#each props.actions as action (action)}<button
        type="button"
        data-slot="split-actions-trigger"
        ><span
          data-slot="split-actions-icon"
          style:--split-actions-color={action.color}
          >{@render action.icon()}</span
        ><span>{action.label}</span></button
      >{/each}</span
  ><span
    data-slot="split-actions-row"
    data-of="first"
    role="group"
    aria-label={props.actions[0].label}
    inert>{@render Options({ of: props.actions[0] })}{@render Back()}</span
  ><span
    data-slot="split-actions-row"
    data-of="second"
    role="group"
    aria-label={props.actions[1].label}
    inert>{@render Back()}{@render Options({ of: props.actions[1] })}</span
  ></span
>
