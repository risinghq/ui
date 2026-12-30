<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A quiet line between messages, as "Atlas added to context".
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { ChatNoteProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: ChatNoteProps = $props();
</script>

<p data-slot="chat-note" class={props.class}>
  {@render draw(props.icon)}{@render draw(props.children)}
</p>
