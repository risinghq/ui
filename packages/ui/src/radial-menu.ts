// A round button that opens a ring of actions around itself. The theme's
// radial-menu.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="radial-menu-trigger"]  the button that opens and closes it
//   [data-slot="radial-menu-ring"]     a role="menu", inert at rest; it holds
//     [data-slot="radial-menu-item"]     a role="menuitem" for each action
// The root gets data-open.

import { popMenu } from "./pop-menu.ts";

export type RadialMenuWork = {
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
};

/**
 * Starts the menu in `root`. `read` returns the work as it is now. Returns the
 * teardown.
 */
export function radialMenu(
  root: HTMLElement,
  read: () => RadialMenuWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="radial-menu-${name}"]`)!;

  return popMenu(root, {
    trigger: slot("trigger"),
    menu: slot("ring"),
    item: '[data-slot="radial-menu-item"]',
    onPick: (item) => read().onSelect(item.dataset.value!),
  });
}
