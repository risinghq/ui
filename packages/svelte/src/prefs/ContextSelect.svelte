<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type Context,
    getContext,
    CONTEXTS,
    setContext,
  } from "@risinghq/ui/theme/prefs";

  import { createSignal, onSettled } from "../part.svelte.ts";
  import { Select } from "../select.ts";
  import { capital } from "./shared.ts";

  const [context, set] = createSignal<Context>("app");
  onSettled(() => {
    set(getContext());
  });
</script>

<Select
  class="ui-prefs-select ui-prefs-context"
  aria-label="Size context"
  options={CONTEXTS.map((c) => ({ value: c, label: capital(c) }))}
  value={context()}
  onValueChange={(value) => {
    const next = CONTEXTS.find((c) => c === value);
    if (!next) return;
    set(next);
    setContext(next);
  }}
></Select>
