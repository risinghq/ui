<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A live effect beside its controls, over the code that draws it.
-->
<script lang="ts">
  import { Button } from "../button.ts";
  import { SegmentedControl } from "../choice.ts";
  import { CopyButton } from "../copy-button.ts";
  import { draw } from "../Draw.svelte";
  import { withBound } from "../part.ts";
  import type { PlaygroundProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  let {
    language: boundLanguage = $bindable(),
    onLanguageChange: tellLanguage,
    ...given
  }: PlaygroundProps = $props();
  const partProps = withBound<PlaygroundProps>(given, {
    language: {
      get: () => boundLanguage,
      set: (next) => (boundLanguage = next),
      tell: () => tellLanguage,
    },
  });
</script>

<div class="ui-playground">
  <div class="ui-playground-stage">{@render draw(partProps.stage)}</div>
  <form
    class="ui-playground-controls"
    aria-label={partProps.label}
    onsubmit={(e) => e.preventDefault()}
  >
    {@render draw(partProps.controls)}<Button
      size="sm"
      onclick={() => partProps.onReset()}>Reset</Button
    >
  </form>
  <div class="ui-playground-code">
    <div class="ui-playground-bar">
      <SegmentedControl
        aria-label="Language"
        options={partProps.languages}
        bind:value={() => partProps.language, () => {}}
        onValueChange={(v) => v && partProps.onLanguageChange(v)}
      ></SegmentedControl><CopyButton text={partProps.code}></CopyButton>
    </div>
    <pre tabindex="0"><code>{partProps.code}</code></pre>
  </div>
</div>
