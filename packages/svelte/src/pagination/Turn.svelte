<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/pagination.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button or a link to one page.
-->
<script lang="ts">
  import { isPlain } from "@risinghq/ui/pagination";

  import { draw } from "../Draw.svelte";
  import type { TurnProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/pagination.css";

  const props: TurnProps = $props();

  const face = () => props.children;

  function press(event: MouseEvent) {
    if (props.isOff || props.isCurrent) event.preventDefault();
    else if (!props.getHref || isPlain(event)) props.onTurn(props.page);
  }
</script>

{#if props.getHref}<a
    href={props.isOff ? undefined : props.getHref?.(props.page)}
    role={props.isOff ? "link" : undefined}
    tabindex={props.isOff ? -1 : undefined}
    data-slot={props.slot}
    aria-label={props.label}
    aria-current={props.isCurrent ? "page" : undefined}
    data-current={props.isCurrent ? "" : undefined}
    aria-disabled={props.isOff ? "true" : undefined}
    data-disabled={props.isOff ? "" : undefined}
    onclick={press}>{@render draw(face())}</a
  >{:else}<button
    type="button"
    data-slot={props.slot}
    aria-label={props.label}
    aria-current={props.isCurrent ? "page" : undefined}
    data-current={props.isCurrent ? "" : undefined}
    aria-disabled={props.isOff ? "true" : undefined}
    data-disabled={props.isOff ? "" : undefined}
    onclick={press}>{@render draw(face())}</button
  >{/if}
