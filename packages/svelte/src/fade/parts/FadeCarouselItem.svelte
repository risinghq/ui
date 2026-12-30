<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.ts";
  import { useWords } from "../../words.ts";
  import { FadeContext, on, type DivProps } from "./shared.ts";

  const props: { page: number } & DivProps = $props();

  const words = useWords();
  const fade = useContext(FadeContext);
  const active = () => props.page === fade.page();
</script>

<div
  id={`${fade.id}-${props.page}`}
  data-slot="carousel-item"
  role="group"
  aria-roledescription="slide"
  aria-label={words.place(props.page, fade.count())}
  aria-hidden={active() ? undefined : "true"}
  inert={!active()}
  data-active={on(active())}
  {...omit(omit(props, "page"), "children")}
>
  {@render draw(omit(props, "page").children)}
</div>
