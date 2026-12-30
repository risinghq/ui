<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.svelte.ts";
  import { tone, type NoteProps } from "./shared.ts";

  const props: NoteProps = $props();

  const rest = omit(props, "tone", "title", "children");
</script>

<div role="note" {...rest} data-slot="note" data-tone={tone(props.tone)}>
  {#if props.title}<strong>{@render draw(props.title)}</strong>{/if}
  <p>{@render draw(props.children)}</p>
</div>
