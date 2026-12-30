<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";

/** A field box that holds an input with text, icons or buttons beside it. */
const PRESSABLE = "input, textarea, select, button, a, label, [tabindex]";

/** A press on the text or icon beside an input goes to the input. */
function focusInput(event: MouseEvent) {
  if ((event.target as Element).closest(PRESSABLE)) return;

  event.preventDefault();
  (event.currentTarget as Element)
    .querySelector<HTMLElement>("input, textarea")
    ?.focus();
}
</script>

<template>
  <div data-slot="input-group" @mousedown="focusInput"><slot /></div>
</template>
