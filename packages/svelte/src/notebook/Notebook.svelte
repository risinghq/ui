<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/notebook.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type Notebook as Handle, notebook } from "@risinghq/ui/notebook";

  import {
    createSignal,
    createMemo,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import Chevron from "./Chevron.svelte";
  import type { Page, NotebookProps } from "./shared.ts";

  import "@risinghq/ui/theme/notebook.css";

  let {
    spread: boundSpread = $bindable(),
    onSpreadChange: tellSpread,
    ...given
  }: NotebookProps = $props();
  const partProps = withBound<NotebookProps>(given, {
    spread: {
      get: () => boundSpread,
      set: (next) => (boundSpread = next),
      tell: () => tellSpread,
    },
  });

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  let handle: Handle | undefined;
  const pages = createMemo<(Page | undefined)[]>(() =>
    partProps.pages.length % 2
      ? [...partProps.pages, undefined]
      : partProps.pages,
  );
  const leaves = createMemo(() =>
    Array.from({ length: pages().length / 2 - 1 }, (_, index) => ({
      index,
      front: pages()[index * 2 + 1],
      back: pages()[index * 2 + 2],
    })),
  );
  const first = untrack(() => partProps.spread ?? partProps.defaultSpread ?? 0);

  createEffect(
    () => [root(), leaves()] as const,
    ([el]) => {
      if (!el) return;
      handle = notebook(el, () => ({
        status: partProps.status ?? words.openPages,
        onSpreadChange: (spread) => partProps.onSpreadChange?.(spread),
      }));
      return () => handle?.stop();
    },
  );
  createEffect(
    () => partProps.spread,
    (spread) => {
      if (spread !== undefined) handle?.set(spread);
    },
  );
</script>

<div
  data-slot="notebook"
  role="group"
  aria-label={partProps.label}
  class={partProps.class}
  {@attach ref(setRoot)}
>
  <span data-slot="notebook-cover"></span><span data-slot="notebook-ribbon"
  ></span>
  <div data-slot="notebook-book">
    <div data-slot="notebook-page">{@render pages()[0]?.()}</div>
    {#each leaves() as leaf (leaf)}<div
        data-slot="notebook-leaf"
        data-turned={leaf.index < first ? "" : undefined}
        style:--index={leaf.index}
        style:--count={leaves().length}
      >
        <div data-slot="notebook-page">{@render leaf.front?.()}</div>
        <div data-slot="notebook-page">{@render leaf.back?.()}</div>
      </div>{/each}
    <div data-slot="notebook-page">{@render pages().at(-1)?.()}</div>
  </div>
  <button
    type="button"
    data-slot="notebook-turn"
    data-by="-1"
    aria-label={partProps.previousLabel ?? words.previousPages}
    ><Chevron d="m15 5-7 7 7 7"></Chevron></button
  ><button
    type="button"
    data-slot="notebook-turn"
    data-by="1"
    aria-label={partProps.nextLabel ?? words.nextPages}
    ><Chevron d="m9 5 7 7-7 7"></Chevron></button
  ><span data-slot="visually-hidden"
    ><span data-slot="notebook-status" role="status"></span></span
  >
</div>
