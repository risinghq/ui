<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/lanes.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { LaneItem } from "@risinghq/ui/lanes";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/lanes.css";

  const props: {
    item: LaneItem;
    done: number;
    hours: string;
    onSelect?: () => void;
  } = $props();
</script>

<svelte:element
  this={props.onSelect ? "button" : "div"}
  type={props.onSelect ? "button" : undefined}
  onclick={props.onSelect}
  data-slot="lane-item"
  data-tone={props.item.tone}
  data-state={props.done === 1 ? "past" : props.done > 0 ? "active" : undefined}
  style:--lane-done={props.done}
  ><span data-slot="lane-item-label">{props.item.label}</span><span
    data-slot="lane-item-note">{props.item.note ?? props.hours}</span
  >{#if props.item.note}<span class="ui-visually-hidden">{props.hours}</span
    >{/if}</svelte:element
>
