<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import { computed } from "vue";

import { usePress, type Press } from "./pending.ts";

/** A native button. Return a promise from its click handler and it stays
 * pending until that settles, so a form cannot submit twice. */
const props = defineProps<{
  /** secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  /** Keeps a disabled button in the tab order, for one whose reason a tooltip
   * gives. */
  focusableWhenDisabled?: boolean;
  /** Work no promise tells the button of, such as the action of its form. */
  pending?: boolean;
  /** What a screen reader hears when the work takes longer than a second. */
  pendingLabel?: string;
  onClick?: Press | Press[];
}>();
defineSlots<{ default?: (state: { pending: boolean }) => unknown }>();

const { isPending, press } = usePress(() => ({
  onClick: props.onClick,
  disabled: props.disabled,
  pending: props.pending,
  label: props.pendingLabel ?? "Loading",
}));

// The native `disabled` drops the focus, so a button that works or that asks to
// stay focusable only says it rests.
const isNative = computed(() => props.disabled && !props.focusableWhenDisabled);
const isResting = computed(
  () => !isNative.value && (props.disabled || isPending.value),
);
</script>

<template>
  <button
    type="button"
    data-slot="button"
    :data-variant="variant === 'secondary' ? undefined : variant"
    :data-size="size === 'md' ? undefined : size"
    :disabled="isNative || undefined"
    :aria-disabled="isResting ? 'true' : undefined"
    :aria-busy="isPending ? 'true' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :data-pending="isPending ? '' : undefined"
    @click="press"
  >
    <slot :pending="isPending" />
  </button>
</template>
