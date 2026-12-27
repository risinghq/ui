// A panel that opens and closes, tied to a component's state.

import { CLOSED, createPanel, type Panel } from "@risinghq/ui/panel";
import { nextTick, watch } from "vue";

import { attacher } from "./attach.ts";

/**
 * The attributes of a panel that follows `isOpen`. `reveal` runs when the
 * browser finds text inside a closed one. The first `hidden` is the only one
 * Vue writes; from then on the attribute belongs to the panel.
 */
export function usePanel(
  isOpen: () => boolean,
  size: `--${string}`,
  reveal: () => void,
) {
  let panel: Panel | undefined;

  const ref = attacher((el) => {
    async function onFind() {
      reveal();
      // The browser has shown it by now, also to an owner who refused.
      await nextTick();
      if (!isOpen()) panel?.close();
    }

    panel = createPanel(el, size, onFind);
    return panel.stop;
  });

  watch(isOpen, (open) => (open ? panel?.open() : panel?.close()), {
    flush: "post",
  });

  // `^` writes an attribute; as a property Vue would turn it into `true`.
  return { ref: ref as never, "^hidden": isOpen() ? undefined : CLOSED };
}
