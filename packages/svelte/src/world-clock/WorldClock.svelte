<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/world-clock.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { onTick, zoneTime, zoneCity } from "@risinghq/ui/world-clock";

  import { createSignal, createEffect, ref, createMemo } from "../part.ts";
  import Face from "./Face.svelte";
  import type { WorldClockProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/world-clock.css";

  const props: WorldClockProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const [now, setNow] = createSignal<number>();
  createEffect(
    () => ({ el: root(), seconds: props.seconds }),
    ({ el, seconds }) =>
      el ? onTick(seconds ? "second" : "minute", setNow) : undefined,
  );
  const language = () =>
    props.language ??
    (root()?.closest<HTMLElement>("[lang]")?.lang || undefined);
</script>

<ul data-slot="world-clock" aria-label={props.label} {@attach ref(setRoot)}>
  {#each props.zones as entry (entry)}{const time = $derived(
      createMemo(() => {
        const at = now();
        return at === undefined
          ? undefined
          : zoneTime(at, entry.zone, {
              language: language(),
              seconds: props.seconds,
              hour12: props.hour12,
            });
      }),
    )}
    <li data-slot="world-clock-zone">
      {#if props.face !== false}<Face time={time()} seconds={props.seconds}
        ></Face>{/if}<span data-slot="world-clock-label"
        >{entry.label ?? zoneCity(entry.zone)}</span
      ><time data-slot="world-clock-time"
        >{time()?.time ?? (props.seconds ? "--:--:--" : "--:--")}</time
      ><span data-slot="world-clock-note">{time()?.note ?? "\u00a0"}</span>
    </li>{/each}
</ul>
