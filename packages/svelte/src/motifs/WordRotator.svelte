<!-- Cycles through words in place. Assistive tech reads the whole list once. -->
<script lang="ts" module>
  import type { ClassValue } from "svelte/elements";

  export type WordRotatorProps = {
    words: string[];
    /** Milliseconds each word shows. Defaults to 3000. */
    interval?: number;
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { rotator } from "@risinghq/ui/rotator";
  import type { Attachment } from "svelte/attachments";

  let { words, interval, class: className }: WordRotatorProps = $props();

  // rotator() reads the words once, so a new list re-attaches it.
  const attach = $derived.by((): Attachment<HTMLElement> => {
    const ms = interval;
    void words.join("\n");
    return (el) => rotator(el, ms);
  });
</script>

<span {@attach attach} data-slot="rotator" class={className}>
  <span class="visually-hidden">{words.join(", ")}</span>
  <span data-slot="rotator-track" aria-hidden="true">
    {#each words as word, i (word)}
      <span data-slot="rotator-word" data-current={i === 0 ? "" : undefined}>{word}</span>
    {/each}
  </span>
</span>
