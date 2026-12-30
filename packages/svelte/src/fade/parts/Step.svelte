<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { pageAt } from "@risinghq/ui/pages";

  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.svelte.ts";
  import { FadeContext, on, passed, type ButtonProps } from "./shared.ts";

  const props: { step: 1 | -1 } & ButtonProps = $props();

  const fade = useContext(FadeContext);
  const target = () =>
    pageAt(fade.page(), props.step, fade.count(), fade.loop());
  const disabled = () => target() === undefined;
</script>

<button
  type="button"
  data-slot={props.step === 1 ? "carousel-next" : "carousel-previous"}
  aria-controls={fade.id}
  aria-disabled={disabled() ? "true" : undefined}
  data-disabled={on(disabled())}
  {...omit(omit(props, "step"), "children")}
  onclick={(event) => {
    const next = target();
    if (passed(props.onclick, event) && next !== undefined) fade.go(next);
  }}>{@render draw(omit(props, "step").children)}</button
>
