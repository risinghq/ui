<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/lanes.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    clockTime,
    axisShare,
    type Gap,
    type Lane,
    freeGaps,
    laneTicks,
    doneShare,
  } from "@risinghq/ui/lanes";

  import { createSignal, createEffect, ref, css } from "../part.svelte.ts";
  import Item from "./Item.svelte";
  import type { LanesProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/lanes.css";

  const props: LanesProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const print = (at: number) => (props.format ?? clockTime)(at);
  const share = (at: number) => axisShare(at, props.start, props.end);
  const place = (gap: Gap) => ({
    "--lane-start": share(gap.start),
    "--lane-end": share(gap.end),
  });
  const gaps = (lane: Lane) =>
    props.free === undefined
      ? []
      : freeGaps(
          lane.items,
          { start: Math.max(props.start, props.now ?? 0), end: props.end },
          props.freeFrom ?? 15,
        );

  // A schedule wider than its box opens at the present, not at the morning.
  createEffect(root, (el) => {
    if (el && props.now !== undefined) {
      const line = el.querySelector<HTMLElement>("[data-slot=lanes-now-line]");
      el.scrollLeft = (line?.offsetLeft ?? 0) - el.clientWidth / 4;
    }
  });
</script>

<section
  data-slot="lanes"
  aria-label={props.label}
  tabindex="0"
  {@attach ref(setRoot)}
  style:--lanes-hours={(props.end - props.start) / 60}
>
  <div data-slot="lanes-body">
    <div data-slot="lanes-axis" aria-hidden="true">
      {#each laneTicks(props.start, props.end, props.every ?? 60) as at}<span
          data-slot="lanes-tick"
          style:--lane-start={share(at)}>{print(at)}</span
        >{/each}
    </div>
    <ul data-slot="lanes-list">
      {#each props.lanes as lane (lane.value)}<li data-slot="lane">
          <div data-slot="lane-header">
            <span data-slot="lane-label">{lane.label}</span>{#if lane.note}<span
                data-slot="lane-note">{lane.note}</span
              >{/if}
          </div>
          <ul data-slot="lane-track">
            {#each gaps(lane) as gap (gap)}<li
                data-slot="lane-free"
                style={css(place(gap))}
              >
                <span>{props.free}</span><span class="ui-visually-hidden"
                  >{`${print(gap.start)}–${print(gap.end)}`}</span
                >
              </li>{/each}{#each lane.items as item (item.value)}<li
                data-slot="lane-place"
                style={css(place(item))}
              >
                <Item
                  {item}
                  done={doneShare(item, props.now)}
                  hours={`${print(item.start)}–${print(item.end)}`}
                  onSelect={props.onSelect &&
                    (() => props.onSelect?.(item, lane))}
                ></Item>
              </li>{/each}
          </ul>
        </li>{/each}
    </ul>
    {#if props.now !== undefined}<div data-slot="lanes-now" aria-hidden="true">
        <span data-slot="lanes-now-line" style:--lane-start={share(props.now!)}
          ><span data-slot="lanes-now-time">{print(props.now!)}</span></span
        >
      </div>{/if}
  </div>
</section>
