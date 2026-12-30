<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { linesOf, type CanvasShape } from "@risinghq/ui/canvas";

  import { parts } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/canvas.css";

  const props: { shape: CanvasShape } = $props();
</script>

<parts.Shape value={props.shape.id}
  ><parts.Hit value={props.shape.id}
  ></parts.Hit>{#if props.shape.type === "text"}<parts.Text
      value={props.shape.id}
      >{#each linesOf(props.shape.text ?? "") as line, index}<tspan
          x="0"
          dy={index === 0 ? "1em" : "1.25em"}>{line || " "}</tspan
        >{/each}</parts.Text
    >{:else}<parts.Path value={props.shape.id}></parts.Path>{/if}</parts.Shape
>
