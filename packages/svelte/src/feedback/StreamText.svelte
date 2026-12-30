<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Text that arrives in pieces, as a model's answer.
-->
<script lang="ts">
  import { createMemo } from "../part.svelte.ts";
  import type { StreamTextProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: StreamTextProps = $props();

  const chunks = createMemo<string[]>((prev) => {
    const text = props.text;
    const whole = text ? [text] : [];
    if (!props.streaming || !prev) return whole;
    const shown = prev.join("");
    if (!text.startsWith(shown)) return whole;
    return text.length > shown.length
      ? [...prev, text.slice(shown.length)]
      : prev;
  });
</script>

<svelte:element
  this={props.as ?? "p"}
  data-slot="stream"
  class={props.class}
  aria-busy={props.streaming ? "true" : undefined}
  >{#each chunks() as chunk}<span data-slot="stream-chunk">{chunk}</span
    >{/each}<span data-slot="stream-caret" aria-hidden="true"
  ></span></svelte:element
>
