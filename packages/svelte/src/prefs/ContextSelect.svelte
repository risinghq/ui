<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type Context,
    getContext,
    CONTEXTS,
    setContext,
  } from "@risinghq/ui/theme/prefs";

  import { createSignal, onSettled } from "../part.ts";
  import { Select } from "../select.ts";
  import { useWords } from "../words.ts";
  import { capital } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/scheme-toggle.css";

  const words = useWords();
  const [context, set] = createSignal<Context>("app");
  onSettled(() => {
    set(getContext());
  });
</script>

<Select
  class="ui-prefs-select ui-prefs-context"
  aria-label={words.sizeContext}
  options={CONTEXTS.map((c) => ({ value: c, label: capital(c) }))}
  bind:value={() => context(), () => {}}
  onValueChange={(value) => {
    const next = CONTEXTS.find((c) => c === value);
    if (!next) return;
    set(next);
    setContext(next);
  }}
></Select>
