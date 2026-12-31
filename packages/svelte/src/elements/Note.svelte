<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { tone, type NoteProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: NoteProps = $props();

  const rest = omit(props, "tone", "title", "children");
</script>

<div role="note" {...rest} data-slot="note" data-tone={tone(props.tone)}>
  {#if props.title}{const title = $derived(props.title!)}<strong
      >{@render draw(title)}</strong
    >{/if}
  <p>{@render draw(props.children)}</p>
</div>
