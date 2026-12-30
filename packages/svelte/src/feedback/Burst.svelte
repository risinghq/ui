<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Sends particles out from its children, as for a like.
-->
<script lang="ts">
  import { burst } from "@risinghq/ui/feedback";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, ref } from "../part.svelte.ts";
  import type { BurstProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: BurstProps = $props();

  const [el, setEl] = createSignal<HTMLElement>();
  let was: boolean | undefined;
  createEffect(
    () => ({ el: el(), on: props.when, count: props.count }),
    ({ el: node, on, count }) => {
      if (node && on && was === false) burst(node, { count });
      was = on;
    },
  );
</script>

<span data-slot="burst" class={props.class} {@attach ref(setEl)}
  >{@render draw(props.children)}</span
>
