<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A list whose children enter, leave and slide to new places as it changes.
Render it as usual; the motion follows the DOM.
-->
<script lang="ts">
  import { listMotion, type ListMovement } from "@risinghq/ui/flip";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, css, ref } from "../part.svelte.ts";
  import type { MotionListProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: MotionListProps = $props();

  const [el, setEl] = createSignal<HTMLElement>();
  createEffect(
    () => ({ el: el(), movement: props.movement?.join(" ") }),
    ({ el: node, movement }) =>
      node
        ? listMotion(node, {
            movement: movement?.split(" ") as ListMovement[] | undefined,
          })
        : undefined,
  );
</script>

<svelte:element
  this={props.as ?? "ul"}
  data-slot="motion-list"
  class={props.class}
  style={css(props.style)}
  {@attach ref(setEl)}>{@render draw(props.children)}</svelte:element
>
