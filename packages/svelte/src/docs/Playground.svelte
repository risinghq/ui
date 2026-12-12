<!-- A live effect beside its controls, over the code that draws it. -->
<script lang="ts">
  import type { Snippet } from "svelte";

  import Button from "../button/Button.svelte";
  import type { Choice } from "../choice/choice.ts";
  import SegmentedControl from "../choice/SegmentedControl.svelte";
  import CodeBlock from "./CodeBlock.svelte";
  import CopyButton from "./CopyButton.svelte";

  let {
    stage,
    controls,
    label,
    onReset,
    code,
    languages,
    language,
    onLanguageChange,
  }: {
    /** The live effect. */
    stage: Snippet;
    /** Fields bound to the effect's options. */
    controls: Snippet;
    /** Names the form that holds the controls. */
    label: string;
    /** Puts every control back to its first value. */
    onReset: () => void;
    /** The source that draws the effect as the controls set it. */
    code: string;
    /** Languages the code can be shown in. */
    languages: Choice[];
    language: string;
    onLanguageChange: (language: string) => void;
  } = $props();
</script>

<div class="playground">
  <div class="playground-stage">{@render stage()}</div>
  <form class="playground-controls" aria-label={label} onsubmit={(e) => e.preventDefault()}>
    {@render controls()}
    <Button size="sm" onclick={() => onReset()}>Reset</Button>
  </form>
  <div class="playground-code">
    <div class="playground-bar">
      <SegmentedControl
        aria-label="Language"
        options={languages}
        value={language}
        onValueChange={(v) => v && onLanguageChange(v)}
      />
      <CopyButton text={() => code} />
    </div>
    <CodeBlock {code} />
  </div>
</div>
