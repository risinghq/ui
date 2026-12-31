import { announce } from "@risinghq/ui/announce";
import { computed, onScopeDispose, shallowRef } from "vue";

export type Press = (event: MouseEvent) => unknown;

/** Work that ends sooner is not worth a word. */
const ANNOUNCE_AFTER = 1000;

const isPromise = (value: unknown): value is Promise<unknown> =>
  typeof (value as Promise<unknown> | undefined)?.then === "function";

/** Runs a press, and is pending until every promise it returned settles. */
export function usePress(
  read: () => {
    onClick?: Press | Press[];
    disabled?: boolean;
    pending?: boolean;
    label: string;
  },
) {
  const isWorking = shallowRef(false);
  const isPending = computed(() => isWorking.value || Boolean(read().pending));
  let timer: ReturnType<typeof setTimeout> | undefined;
  onScopeDispose(() => clearTimeout(timer));

  async function track(work: Promise<unknown>[]) {
    isWorking.value = true;
    timer = setTimeout(() => announce(read().label), ANNOUNCE_AFTER);
    await Promise.allSettled(work);

    clearTimeout(timer);
    isWorking.value = false;
  }

  function press(event: MouseEvent) {
    const { onClick, disabled } = read();
    if (disabled || isPending.value) {
      // Or a submit button would send its form.
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    const work = [onClick ?? []]
      .flat()
      .map((run) => run(event))
      .filter(isPromise);
    if (!work.length) return;

    void track(work);
    // Vue hands a failure to the app's error handler.
    return Promise.all(work);
  }

  return { isPending, press };
}
