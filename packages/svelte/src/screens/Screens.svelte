<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/screens.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { screens } from "@risinghq/ui/screens";

  import { createSignal, createEffect, css, ref } from "../part.svelte.ts";
  import type { ScreensProps } from "./shared.ts";

  import "@risinghq/ui/theme/screens.css";

  const props: ScreensProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? screens(el) : undefined));
</script>

<div
  data-slot="screens"
  class={props.class}
  style={css(props.style)}
  {@attach ref(setRoot)}
>
  {#each props.screens as screen (screen.value)}<div
      data-slot="screen"
      data-active={screen.value === props.value ? "" : undefined}
    >
      {@render screen.content()}
    </div>{/each}
</div>
