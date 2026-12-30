<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type Theme,
    getTheme,
    THEMES,
    setTheme,
  } from "@risinghq/ui/theme/prefs";

  import { createSignal, onSettled } from "../part.svelte.ts";
  import { Select } from "../select.ts";
  import { capital } from "./shared.ts";

  const [theme, set] = createSignal<Theme>("rising");
  onSettled(() => {
    set(getTheme());
  });
</script>

<Select
  class="ui-prefs-select"
  aria-label="Theme"
  options={THEMES.map((t) => ({ value: t, label: capital(t) }))}
  value={theme()}
  onValueChange={(value) => {
    const next = THEMES.find((t) => t === value);
    if (!next) return;
    set(next);
    setTheme(next);
  }}
></Select>
