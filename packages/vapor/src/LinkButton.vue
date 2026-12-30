<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";

/** A link that looks like a button. With no `href` it reads as disabled. */
defineProps<{
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}>();
</script>

<template>
  <a
    :href="href"
    :role="href === undefined ? 'link' : undefined"
    :aria-disabled="href === undefined ? 'true' : undefined"
    data-slot="button"
    :data-variant="variant === 'secondary' ? undefined : variant"
    :data-size="size === 'md' ? undefined : size"
  >
    <slot />
  </a>
</template>
