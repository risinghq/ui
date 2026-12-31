<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One setting that applies at once: its label and description, then its control.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { SettingsRowProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: SettingsRowProps = $props();

  const rest = omit(props, "class", "label", "description", "for", "children");
</script>

<div {...rest} data-slot="settings-row" class={props.class}>
  <div data-slot="settings-row-text">
    <label for={props.for}>{@render draw(props.label)}</label
    >{#if props.description}{const description = $derived(props.description!)}
      <p>{@render draw(description)}</p>{/if}
  </div>
  <div data-slot="settings-row-control">{@render draw(props.children)}</div>
</div>
