<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import { computed, provide, useId, useTemplateRef } from "vue";

import {
  FIELD,
  useSpokenError,
  useValidity,
  type FieldState,
  type ValidityKey,
} from "./field-state.ts";

/** A label, a control, a description and its errors, tied together. */
const props = defineProps<{
  /** The id of the control, when it needs one you know. */
  id?: string;
  label?: string;
  description?: string;
  /** An error your code decided, such as a server's. Marks the field invalid. */
  error?: string;
  /** Messages for the browser's own validation, shown after a submit. */
  messages?: Partial<Record<ValidityKey, string>>;
  name?: string;
  disabled?: boolean;
}>();

const base = useId();
const { refused, onInvalid, recheck } = useValidity(() => props.messages);
const message = computed(
  () => refused.value && props.messages?.[refused.value],
);
useSpokenError(useTemplateRef<HTMLElement>("errorLine"), () => props.error);

const field = computed<FieldState>(() => {
  const lines = {
    description: props.description,
    error: props.error,
    message: message.value,
  };
  const shown = Object.entries(lines).filter(([, content]) => content);

  return {
    id: props.id ?? `${base}-control`,
    labelId: props.label ? `${base}-label` : undefined,
    describedBy:
      shown.map(([part]) => `${base}-${part}`).join(" ") || undefined,
    name: props.name,
    isDisabled: Boolean(props.disabled),
    isInvalid: Boolean(props.error || refused.value),
  };
});
provide(FIELD, field);

const disabledMark = computed(() => (field.value.isDisabled ? "" : undefined));
const invalidMark = computed(() => (field.value.isInvalid ? "" : undefined));
</script>

<template>
  <div
    data-slot="field"
    :data-disabled="disabledMark"
    :data-invalid="invalidMark"
    @invalid.capture="onInvalid"
    @input="recheck"
    @change="recheck"
  >
    <label
      v-if="label"
      :id="field.labelId"
      :for="field.id"
      data-slot="field-label"
      :data-disabled="disabledMark"
      :data-invalid="invalidMark"
      >{{ label }}</label
    >
    <slot />
    <p
      v-if="description"
      :id="`${base}-description`"
      data-slot="field-description"
      :data-disabled="disabledMark"
      :data-invalid="invalidMark"
    >
      {{ description }}
    </p>
    <div
      v-if="error"
      :id="`${base}-error`"
      ref="errorLine"
      data-slot="field-error"
      data-invalid=""
    >
      {{ error }}
    </div>
    <div
      v-if="message"
      :id="`${base}-message`"
      data-slot="field-error"
      data-invalid=""
    >
      {{ message }}
    </div>
  </div>
</template>
