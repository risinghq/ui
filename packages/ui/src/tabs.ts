// Tabs that advance on their own, for any framework's markup. A progress mark
// fills under the selected tab for --tabs-interval, and the tab after it is
// selected when the mark ends, so the timer and the mark cannot drift apart.
// The mark holds while the pointer or keyboard focus is in the tabs, or while
// they are off screen. Picking a tab by hand or key stops the rotation for
// good, unless `resume` is set. With motion off no mark runs, so the tabs stay
// where the reader left them.
//
// The markup is the theme's tabs: the root [data-slot="tabs"] holds a
// [data-slot="tabs-list"] of [data-slot="tabs-tab"], the shown one carrying
// data-selected. This sets data-cycle="running" or "paused" on the root.

import { watchPresence } from "./presence.ts";

const TABS =
  ':scope > [data-slot="tabs-list"] > [data-slot="tabs-tab"]:not([data-disabled])';

export type CycleTabsOptions = {
  /** Goes on rotating from the tab the reader picks. */
  resume?: boolean;
};

/** Starts rotating the tabs in `root`. Returns the teardown. */
export function cycleTabs(
  root: HTMLElement,
  options: CycleTabsOptions = {},
): () => void {
  let hovered = false;
  let focused = false;

  const presence = watchPresence(root, update);

  function update() {
    root.dataset.cycle =
      presence.shown() && !hovered && !focused ? "running" : "paused";
  }

  function advance(event: AnimationEvent) {
    if (event.animationName !== "rising-tabs-progress") return;
    const tabs = [...root.querySelectorAll<HTMLElement>(TABS)];
    const at = tabs.findIndex((tab) => tab.hasAttribute("data-selected"));
    tabs[(at + 1) % tabs.length]?.click();
  }

  function fromList(event: Event) {
    return (
      (event.target as Element).closest('[data-slot="tabs-list"]')
        ?.parentElement === root
    );
  }

  function picked() {
    if (!options.resume) stop();
  }

  function onClick(event: MouseEvent) {
    if (event.isTrusted && fromList(event)) picked();
  }

  function onKey(event: KeyboardEvent) {
    if (event.key !== "Tab" && fromList(event)) picked();
  }

  function onHover(event: PointerEvent) {
    hovered = event.type === "pointerenter";
    update();
  }

  // A press leaves focus on the tab, which must not hold the rotation.
  function onFocus(event: FocusEvent) {
    const at = event.type === "focusin" ? event.target : event.relatedTarget;
    focused =
      at instanceof Element &&
      root.contains(at) &&
      at.matches(":focus-visible");
    update();
  }

  const listeners = [
    ["animationend", advance],
    ["click", onClick],
    ["keydown", onKey],
    ["pointerenter", onHover],
    ["pointerleave", onHover],
    ["focusin", onFocus],
    ["focusout", onFocus],
  ] as const;

  for (const [type, fn] of listeners)
    root.addEventListener(type, fn as EventListener);
  update();

  function stop() {
    presence.destroy();
    for (const [type, fn] of listeners)
      root.removeEventListener(type, fn as EventListener);
    delete root.dataset.cycle;
  }

  return stop;
}
