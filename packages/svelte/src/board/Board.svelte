<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/board.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts" generics="Card extends BoardCard">
  import type { BoardOptions, BoardView, BoardCard } from "@risinghq/ui/board";

  import { Grip } from "../icons.ts";
  import { omit, withBound } from "../part.svelte.ts";
  import { parts, type BoardProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/board.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: BoardProps<Card> = $props();
  const partProps = withBound<BoardProps<Card>>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<parts.Root
  aria-label={partProps.label}
  opens={Boolean(partProps.onCardOpen)}
  {...omit(partProps, "label", "children") as unknown as BoardOptions}
  >{#snippet children(
    state,
  )}{#each state.view as BoardView<Card>[] as lane (lane.column.value)}<div
        data-slot="board-lane"
      >
        <div data-slot="board-header">
          <span>{lane.column.label}</span><span
            data-slot="board-count"
            role="img"
            aria-label={state.labels.count(
              lane.cards.length,
              lane.column.limit,
            )}
            >{lane.cards
              .length}{#if lane.column.limit !== undefined}{` / ${lane.column.limit}`}{/if}</span
          >
        </div>
        <parts.Column value={lane.column.value} aria-label={lane.column.label}
          >{#each lane.cards as card (card.value)}<parts.Card value={card.value}
              ><div data-slot="board-body">
                {#if partProps.children != null}{@render partProps.children?.(
                    card,
                  )}{:else}{card.label}{/if}
              </div>
              <parts.Grip><Grip></Grip></parts.Grip></parts.Card
            >{/each}</parts.Column
        >
      </div>{/each}<parts.Instructions
      >{state.labels
        .instructions}{#if state.opens}{` ${state.labels.open}`}{/if}</parts.Instructions
    >{/snippet}</parts.Root
>
