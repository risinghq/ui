// The screens of an app, one shown at a time. The theme's screens.css fades one
// into the next and slides both a little, the way the reader went. That way is
// all this adds: data-way="forward" or "back" on the root, by the order the
// screens are written in. A change to a screen that scrolled starts at its top.
//
// The markup, inside the root:
//   [data-slot="screen"]  a screen each; the shown one has data-active

const SCREEN = ':scope > [data-slot="screen"]';

/** Watches the screens in `root`. Returns the teardown. */
export function screens(root: HTMLElement): () => void {
  const shownAt = () =>
    [...root.querySelectorAll<HTMLElement>(SCREEN)].findIndex(
      (screen) => screen.dataset.active !== undefined,
    );
  let at = shownAt();

  // Runs before the browser styles the change, so the first frame is right.
  const watch = new MutationObserver(() => {
    const next = shownAt();
    if (next === at || next < 0) return;
    root.dataset.way = next > at ? "forward" : "back";
    root.querySelectorAll(SCREEN)[next]!.scrollTop = 0;
    at = next;
  });
  watch.observe(root, { attributeFilter: ["data-active"], subtree: true });
  return () => watch.disconnect();
}
