<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type Theme,
    getTheme,
    THEMES,
    setTheme,
  } from "@risinghq/ui/theme/prefs";

  import { createSignal, onSettled } from "../part.ts";
  import { Select } from "../select.ts";
  import { useWords } from "../words.ts";
  import { capital } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/scheme-toggle.css";

  const words = useWords();
  const [theme, set] = createSignal<Theme>("rising");
  onSettled(() => {
    set(getTheme());
  });
</script>

<Select
  class="ui-prefs-select"
  aria-label={words.theme}
  options={THEMES.map((t) => ({ value: t, label: capital(t) }))}
  bind:value={() => theme(), () => {}}
  onValueChange={(value) => {
    const next = THEMES.find((t) => t === value);
    if (!next) return;
    set(next);
    setTheme(next);
  }}
></Select>
