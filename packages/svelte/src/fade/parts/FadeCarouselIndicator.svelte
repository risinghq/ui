<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.svelte.ts";
  import { FadeContext, on, passed, type ButtonProps } from "./shared.ts";

  const props: { page: number } & ButtonProps = $props();

  const fade = useContext(FadeContext);
  const selected = () => props.page === fade.page();
</script>

<button
  type="button"
  data-slot="carousel-indicator"
  role="tab"
  aria-selected={selected() ? "true" : "false"}
  aria-controls={`${fade.id}-${props.page}`}
  tabindex={selected() ? 0 : -1}
  data-selected={on(selected())}
  {...omit(omit(props, "page"), "children")}
  onclick={(event) => {
    if (passed(props.onclick, event)) fade.go(props.page);
  }}>{@render draw(omit(props, "page").children)}</button
>
