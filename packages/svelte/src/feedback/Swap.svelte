<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Trades one item for another in place, as an icon that turns into a check.
The items share one cell, so nothing around the swap moves. Assistive tech
reads only the shown item.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import Provided from "../Provided.svelte";
  import { SwapContext, type SwapProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: SwapProps = $props();
</script>

<span
  data-slot="swap"
  data-movement={props.movement ?? "scale blur"}
  class={props.class}
  ><Provided context={SwapContext} value={() => props.value}
    >{@render draw(props.children)}</Provided
  ></span
>
