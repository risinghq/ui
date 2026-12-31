<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/waterfall.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    visibleWaterfallRows,
    Waterfall as WaterfallRoot,
    WaterfallHeaderRow,
    WaterfallColumnHeader,
    WaterfallAxis,
    WaterfallTick,
    WaterfallMark,
    WaterfallRow,
    WaterfallRowHeader,
    WaterfallIndicator,
    WaterfallCell,
    WaterfallBar,
  } from "@ui-sdk/svelte/waterfall";

  import { Chevron } from "../icons.ts";
  import { omit, createSignal, createMemo, css, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { WaterfallProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/waterfall.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    expanded: boundExpanded = $bindable(),
    onExpandedChange: tellExpanded,
    ...given
  }: WaterfallProps = $props();
  const partProps = withBound<WaterfallProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
    expanded: {
      get: () => boundExpanded,
      set: (next) => (boundExpanded = next),
      tell: () => tellExpanded,
    },
  });

  const words = useWords();
  const rest = omit(
    partProps,
    "items",
    "label",
    "heading",
    "columns",
    "marks",
    "color",
    "maxTicks",
    "ticks",
    "expanded",
    "defaultExpanded",
    "onExpandedChange",
  );
  const [own, setOwn] = createSignal(partProps.defaultExpanded ?? []);
  const expanded = () => partProps.expanded ?? own();
  const rows = createMemo(() =>
    visibleWaterfallRows(partProps.items, expanded()),
  );
</script>

<WaterfallRoot
  {...rest}
  aria-label={partProps.label}
  items={partProps.items}
  expanded={expanded()}
  onExpandedChange={(next, details) => {
    partProps.onExpandedChange?.(next, details);
    if (!details.canceled) setOwn(next);
  }}
  ><WaterfallHeaderRow
    ><WaterfallColumnHeader
      >{partProps.heading ?? words.name}</WaterfallColumnHeader
    >{#each partProps.columns as column (column)}<WaterfallColumnHeader
        >{column.label}</WaterfallColumnHeader
      >{/each}<WaterfallColumnHeader
      >{#if partProps.ticks}{const ticks = $derived(
          partProps.ticks!,
        )}<WaterfallAxis
          >{#each ticks as tick (tick)}<WaterfallTick time={tick.time}
              >{tick.label}</WaterfallTick
            >{/each}</WaterfallAxis
        >{:else}<WaterfallAxis maxTicks={partProps.maxTicks}
        ></WaterfallAxis>{/if}{#each partProps.marks as mark (mark)}<WaterfallMark
          time={mark.time}
          ><span class="ui-visually-hidden">{mark.label}</span></WaterfallMark
        >{/each}</WaterfallColumnHeader
    ></WaterfallHeaderRow
  >{#each rows() as row (row.item.value)}<WaterfallRow
      value={row.item.value}
      style={css({ "--waterfall-color": partProps.color?.(row.item) })}
      ><WaterfallRowHeader
        >{#if row.item.children?.length}<WaterfallIndicator
            ><Chevron></Chevron></WaterfallIndicator
          >{/if}<span>{row.item.label}</span></WaterfallRowHeader
      >{#each partProps.columns as column (column)}<WaterfallCell
          >{@render column.cell(row.item)}</WaterfallCell
        >{/each}<WaterfallBar></WaterfallBar></WaterfallRow
    >{/each}</WaterfallRoot
>
