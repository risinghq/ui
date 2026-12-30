<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/title-bar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { titleBar } from "@risinghq/ui/title-bar";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Line from "./Line.svelte";
  import type { TitleBarProps } from "./shared.ts";

  import "@risinghq/ui/theme/title-bar.css";

  const props: TitleBarProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(
    () => [root(), props.actions, !props.onBack] as const,
    ([el]) => (el ? titleBar(el, work) : undefined),
  );
</script>

<div data-slot="title-bar" class={props.class} {@attach ref(setRoot)}>
  <svg data-slot="title-bar-picture" aria-hidden="true"
    ><path data-slot="title-bar-edge"></path><path data-slot="title-bar-ground"
    ></path></svg
  >{#if props.onBack}<button
      type="button"
      data-slot="title-bar-back"
      aria-label={props.backLabel ?? words.back}
      onclick={() => props.onBack?.()}><Line d="m15 5-7 7 7 7"></Line></button
    >{/if}
  <div data-slot="title-bar-subject">
    {#if props.picture}<span data-slot="title-bar-cover"
        >{@render props.picture?.()}</span
      >{/if}<span data-slot="title-bar-text"
      ><span data-slot="title-bar-title">{props.title}</span
      >{#if props.detail}<span data-slot="title-bar-detail">{props.detail}</span
        >{/if}</span
    >
  </div>
  {#each props.actions as action, index (action.value)}<button
      type="button"
      data-slot="title-bar-action"
      data-value={action.value}
      aria-label={action.label}
      style:--place={props.actions.length - index}
      inert>{@render action.icon()}</button
    >{/each}<button
    type="button"
    data-slot="title-bar-more"
    aria-label={props.moreLabel ?? words.actions}
    aria-expanded="false"
    ><Line d="M5 12h.01M12 12h.01M19 12h.01"></Line><Line
      d="m6 6 12 12M18 6 6 18"
    ></Line></button
  >
</div>
