<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { useContext } from "../part.svelte.ts";
  import { SwapContext, type SwapItemProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: SwapItemProps = $props();

  const current = useContext(SwapContext)!;
</script>

<span
  data-slot="swap-item"
  data-current={current() === props.value ? "" : undefined}
  >{@render draw(props.children)}</span
>
