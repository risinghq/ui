<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import { computed, nextTick } from "vue";

import { useField } from "./field-state.ts";

/** A native input that takes its label and errors from the field around it. */
const props = defineProps<{
  id?: string;
  name?: string;
  disabled?: boolean;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  ariaInvalid?: boolean | "true" | "false" | "grammar" | "spelling";
}>();
const model = defineModel<string | number | null>();

const field = useField();
const isDisabled = computed(() => props.disabled || field?.value.isDisabled);
const isInvalid = computed(
  () => `${props.ariaInvalid ?? false}` !== "false" || field?.value.isInvalid,
);
const describedBy = computed(
  () =>
    [props.ariaDescribedby, field?.value.describedBy]
      .filter(Boolean)
      .join(" ") || undefined,
);

/** A number reads "1.0" and "1" as one value, which leaves "1.0" as typed. */
const shows = (input: HTMLInputElement, value: string | number | null) =>
  typeof value === "number"
    ? Number(input.value) === value
    : input.value === (value ?? "");

async function report(event: Event) {
  const input = event.target as HTMLInputElement;
  model.value = input.value;
  // The letter an input method is still building belongs to it.
  if ((event as InputEvent).isComposing) return;

  // A caller who holds the value decides whether what was typed stays.
  await nextTick();
  if (model.value !== undefined && !shows(input, model.value))
    input.value = `${model.value ?? ""}`;
}
</script>

<template>
  <input
    :id="id ?? field?.id"
    data-slot="input"
    :name="name ?? field?.name"
    :value="model"
    :disabled="isDisabled || undefined"
    :aria-label="ariaLabel"
    :aria-labelledby="
      ariaLabelledby ?? (ariaLabel ? undefined : field?.labelId)
    "
    :aria-describedby="describedBy"
    :aria-invalid="isInvalid ? 'true' : undefined"
    :data-disabled="isDisabled ? '' : undefined"
    :data-invalid="isInvalid ? '' : undefined"
    @input="report"
  />
</template>
