<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A conversation. New entries are announced and fade in.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import type { ChatProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: ChatProps = $props();
</script>

<div data-slot="chat" role="log" aria-label={props.label} class={props.class}>
  {@render draw(props.children)}
</div>
