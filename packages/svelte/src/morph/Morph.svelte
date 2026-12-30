<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/morph.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { morph } from "@risinghq/ui/morph";

  import { createSignal, createEffect, css, ref } from "../part.svelte.ts";
  import type { MorphProps } from "./shared.ts";

  import "@risinghq/ui/theme/morph.css";

  const props: MorphProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? morph(el) : undefined));
</script>

<div
  data-slot="morph"
  data-view={props.view}
  data-carry={props.carry ? "" : undefined}
  class={props.class}
  style={css(props.style)}
  {@attach ref(setRoot)}
>
  {#each Object.keys(props.views) as name}<div
      data-slot="morph-view"
      data-name={name}
      data-active={name === props.view ? "" : undefined}
      inert={name !== props.view}
    >
      {@render props.views[name]()}
    </div>{/each}
</div>
