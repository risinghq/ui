<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Short titled points, with no section or heading of their own.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Icon } from "../icon.ts";
  import { omit } from "../part.ts";
  import type { PointListProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: PointListProps = $props();

  const rest = omit(props, "items", "columns", "frame", "numbered", "level");
</script>

<svelte:element
  this={(props.numbered ? "ol" : "ul") as "ul"}
  {...omit(rest, "children")}
  data-slot="point-list"
  data-columns={props.columns ?? 1}
  data-frame={props.frame === "none" ? undefined : props.frame}
  >{#each props.items as item (item)}<li data-slot="point">
      {#if item.icon}{const icon = $derived(item.icon!)}<Icon {icon}
        ></Icon>{/if}<svelte:element this={`h${props.level ?? 3}`}
        >{#if item.href}{const href = $derived(item.href!)}<a {href}
            >{item.title}</a
          >{:else}{item.title}{/if}{#if item.tag}{" "}<span
            data-slot="point-tag">{item.tag}</span
          >{/if}</svelte:element
      >{#if item.text}<p>{@render draw(item.text)}</p>{/if}
    </li>{/each}</svelte:element
>
