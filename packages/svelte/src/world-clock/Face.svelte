<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/world-clock.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { handAngles, type ZoneTime } from "@risinghq/ui/world-clock";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/world-clock.css";

  const props: { time: ZoneTime | undefined; seconds?: boolean } = $props();

  const angles = () => props.time && handAngles(props.time);
  const night = () =>
    props.time && (props.time.hour < 6 || props.time.hour >= 18);
</script>

<svg
  data-slot="world-clock-face"
  data-night={night() ? "" : undefined}
  viewBox="-50 -50 100 100"
  aria-hidden="true"
  ><circle r="49"></circle><path d="M0-44v6M44 0h-6M0 44v-6M-44 0h6"
  ></path>{#if angles()}{const at = $derived(angles()!)}<line
      data-hand="hour"
      y2="-22"
      transform={`rotate(${at.hour})`}
    ></line><line data-hand="minute" y2="-34" transform={`rotate(${at.minute})`}
    ></line>{#if props.seconds}<line
        data-hand="second"
        y1="8"
        y2="-38"
        transform={`rotate(${at.second})`}
      ></line>{/if}{/if}</svg
>
