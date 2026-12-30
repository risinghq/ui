// Runs a <dialog> as a modal of the box around it, such as a sheet of an app
// shown in a phone. The page outside the box stays in use, and what the page
// draws over the box stays over the dialog, which is not in the top layer.
// The box needs a position, and the dialog is a direct child of it.

import type { Modal, ModalOptions } from "./modal.ts";

export function insideModal(
  dialog: HTMLDialogElement,
  read: () => Pick<ModalOptions, "onDismiss">,
): Modal {
  const events = new AbortController();
  let held: HTMLElement[] = [];
  let opener: Element | null = null;

  function show() {
    if (dialog.open) return;
    opener = document.activeElement;
    held = [...dialog.parentElement!.children].filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== dialog && !el.inert,
    );
    for (const el of held) el.inert = true;
    dialog.show();
    if (!dialog.querySelector("[autofocus]"))
      dialog.focus({ preventScroll: true });
  }

  function close() {
    if (!dialog.open) return;
    // A view that is inert as it leaves has lost the focus to the page already.
    const focused = document.activeElement;
    const hadFocus =
      !focused || focused === document.body || dialog.contains(focused);
    for (const el of held) el.inert = false;
    held = [];
    dialog.close();
    if (hadFocus && opener instanceof HTMLElement)
      opener.focus({ preventScroll: true });
  }

  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      read().onDismiss("escape-key");
    },
    { signal: events.signal },
  );

  return {
    show,
    async hide() {
      close();
    },
    stop() {
      events.abort();
      close();
    },
  };
}
