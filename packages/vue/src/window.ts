// A <dialog> that is on the page only while it is open or on its way out.

import { modal, type Modal, type ModalOptions } from "@risinghq/ui/modal";
import { h, onMounted, shallowRef, watch, type Ref } from "vue";

import { attacher } from "./attach.ts";
import type { Child } from "./component.ts";

export function useWindow(
  open: Ref<boolean>,
  read: () => ModalOptions,
): (attributes: object, content: () => Child) => Child {
  const isLeaving = shallowRef(false);
  let dialog: Modal | undefined;

  const attach = attacher((el) => {
    dialog = modal(el as HTMLDialogElement, read);
    return dialog.stop;
  });

  const show = () => {
    if (open.value) dialog?.show();
  };

  async function leave() {
    if (!dialog) return;
    isLeaving.value = true;
    await dialog.hide();
    isLeaving.value = false;
  }

  // Before the render that would take the dialog off the page.
  watch(open, (isOpen) => {
    if (!isOpen) void leave();
  });
  watch(open, show, { flush: "post" });
  onMounted(show);

  return (attributes, content) =>
    open.value || isLeaving.value
      ? h("dialog", { tabindex: -1, ...attributes, ref: attach as never }, [
          content(),
        ])
      : null;
}
