<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/run-card.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
An agent's mark, drawn as dots in the current text colour.
-->
<script lang="ts">
  import { glyphDots } from "@risinghq/ui/run-card";

  import type { AgentGlyphProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/tooltip.css";
  import "@risinghq/ui/theme/run-card.css";

  const props: AgentGlyphProps = $props();
</script>

<svg
  data-slot="agent-glyph"
  data-active={props.active ? "" : undefined}
  viewBox="0 0 11 11"
  role={props.label ? "img" : undefined}
  aria-label={props.label}
  aria-hidden={props.label ? undefined : "true"}
  >{#each glyphDots(props.dots) as dot, i (dot)}<rect
      x={dot.x}
      y={dot.y}
      width="3"
      height="3"
      rx="0.6"
      style:--dot={i}
    ></rect>{/each}</svg
>
