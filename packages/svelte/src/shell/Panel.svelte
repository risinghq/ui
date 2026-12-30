<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, onSettled } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { PanelProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: PanelProps = $props();

  const words = useWords();
  const rest = omit(props, "class", "children", "onClose", "foldable");
  onSettled(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) props.onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
</script>

<div
  class="ui-app-panel-handle"
  role="separator"
  tabindex="0"
  aria-orientation="vertical"
  aria-label={words.resizePanel}
></div>
<aside
  aria-label={words.details}
  {...rest}
  class={["ui-app-panel", props.class]}
  data-foldable={props.foldable ? "" : undefined}
>
  {#if props.onClose || props.foldable}<button
      type="button"
      class="ui-app-panel-close"
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      data-panel-toggle={props.foldable ? "" : undefined}
      aria-label={words.closePanel}
      onclick={() => props.onClose?.()}
      ><svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"></path></svg
      ></button
    >{/if}{@render draw(props.children)}
</aside>
