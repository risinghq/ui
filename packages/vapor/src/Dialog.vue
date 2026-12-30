<script setup vapor lang="ts">
import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/overlay.css";
import { modal, type Modal } from "@risinghq/ui/modal";
import { useWords } from "@risinghq/ui/vue/words";
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useTemplateRef,
  watch,
} from "vue";

defineOptions({ inheritAttrs: false });

/** A modal window with a title, a body, actions and a close button. */
const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    /** False leaves the page around it lit and in use. */
    modal?: boolean;
    /** False keeps it open on a press outside, for one that holds text. */
    closeOnOutsidePress?: boolean;
  }>(),
  { modal: true, closeOnOutsidePress: true },
);
defineSlots<{
  default?: () => unknown;
  title?: () => unknown;
  description?: () => unknown;
  /** Buttons along the bottom. */
  actions?: () => unknown;
}>();

const open = defineModel<boolean>("open", { default: false });

const id = useId();
const words = useWords();
const element = useTemplateRef<HTMLDialogElement>("element");
/** Also while it is on its way out. */
const isOnPage = ref(open.value);
let dialog: Modal | undefined;

async function show() {
  isOnPage.value = true;
  await nextTick();
  if (!open.value || !element.value) return;

  dialog ??= modal(element.value, () => ({
    modal: props.modal,
    closeOnOutsidePress: props.closeOnOutsidePress,
    onDismiss: () => (open.value = false),
  }));
  dialog.show();
}

async function leave() {
  await dialog?.hide();
  if (open.value) return;

  drop();
  isOnPage.value = false;
}

function drop() {
  dialog?.stop();
  dialog = undefined;
}

watch(open, (isOpen) => void (isOpen ? show() : leave()));
onMounted(() => open.value && void show());
onBeforeUnmount(drop);
</script>

<template>
  <dialog
    v-if="isOnPage"
    ref="element"
    tabindex="-1"
    v-bind="$attrs"
    data-slot="dialog-content"
    :aria-labelledby="`${id}-title`"
    :aria-describedby="
      description || $slots.description ? `${id}-description` : undefined
    "
  >
    <h2 :id="`${id}-title`" data-slot="dialog-title">
      <slot name="title">{{ title }}</slot>
    </h2>
    <p
      v-if="description || $slots.description"
      :id="`${id}-description`"
      data-slot="dialog-description"
    >
      <slot name="description">{{ description }}</slot>
    </p>
    <slot />
    <footer v-if="$slots.actions" data-slot="overlay-actions">
      <slot name="actions" />
    </footer>
    <button type="button" data-slot="dialog-close" :aria-label="words.close" />
  </dialog>
</template>
