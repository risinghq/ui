<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/timeline.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Timeline as TimelineRoot,
    TimelineItem,
    TimelineMarker,
    TimelineConnector,
    TimelineTitle,
    TimelineTime,
    TimelineDescription,
  } from "@ui-sdk/svelte/timeline";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import { type TimelineEvent, printed, type TimelineProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/timeline.css";

  const props: TimelineProps = $props();

  const rest = omit(props, "items", "label", "language");
  const words = (item: TimelineEvent) =>
    item.when ?? (item.date && printed(item.date, props.language));
</script>

<TimelineRoot {...rest} aria-label={props.label}
  >{#each props.items as item (item)}<TimelineItem status={item.status}
      ><TimelineMarker>{@render draw(item.icon)}</TimelineMarker
      ><TimelineConnector></TimelineConnector><TimelineTitle
        >{@render draw(item.title)}</TimelineTitle
      >{#if words(item)}<TimelineTime datetime={item.date}
          >{@render draw(words(item))}</TimelineTime
        >{/if}{#if item.description}<TimelineDescription
          >{@render draw(item.description)}</TimelineDescription
        >{/if}</TimelineItem
    >{/each}</TimelineRoot
>
