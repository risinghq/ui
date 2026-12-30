<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/prefs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Stops and restarts everything on the page that moves by itself. The label
stays the same, since aria-pressed says which state it is in.
-->
<script lang="ts">
  import { motionPaused, pauseMotion } from "@risinghq/ui/theme/prefs";

  import { createSignal, onSettled } from "../part.ts";
  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/scheme-toggle.css";

  const props: { label?: string } = $props();

  const words = useWords();
  const [paused, set] = createSignal(false);
  onSettled(() => {
    set(motionPaused());
  });
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  data-motion-toggle=""
  type="button"
  aria-label={props.label ?? words.pauseMotion}
  aria-pressed={paused() ? "true" : "false"}
  onclick={() => {
    const next = !motionPaused();
    set(next);
    pauseMotion(next);
  }}
  ><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"
    ><path d={paused() ? "M5 3v10l8-5z" : "M4 3h2.75v10H4zM9.25 3H12v10H9.25z"}
    ></path></svg
  ></button
>
