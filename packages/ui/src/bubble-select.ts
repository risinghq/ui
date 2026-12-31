// A button that shows one of a few choices, and opens a bubble with all of them
// side by side. The theme's bubble-select.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="bubble-select-trigger"]  the button; it holds
//     [data-slot="bubble-select-word"]     the current label, as text
//     [data-slot="bubble-select-moving"]   the same, drawn by letters.ts, in
//       [data-slot="letters"]                a box whose width follows it
//   [data-slot="bubble-select-bubble"]   a role="menu", inert at rest; it holds
//     [data-slot="bubble-select-choice"]   a role="menuitemradio" for each
// The root gets data-open; data-ready once the letters are drawn, which then
// take the place of the word; and data-side="below" where there is no room
// above. --shift keeps the bubble on screen, and --word is the label's width.

import { letters } from "./letters.ts";
import { popMenu, shiftInto } from "./pop-menu.ts";

export type BubbleSelectWork = {
  /** Runs when a choice is picked that is not the current one. */
  onPick: (value: string) => void;
};

/**
 * Starts the select in `root`. `read` returns the work as it is now. Returns
 * the teardown.
 */
export function bubbleSelect(
  root: HTMLElement,
  read: () => BubbleSelectWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="bubble-select-${name}"]`)!;
  const trigger = slot("trigger");
  const bubble = slot("bubble");
  const word = slot("word");
  const drawn = slot("moving").querySelector<HTMLElement>(
    '[data-slot="letters"]',
  )!;
  const text = letters(drawn);

  /** Picks the side with room, and keeps the bubble between the edges. */
  function place() {
    const box = root.getBoundingClientRect();
    const { offsetWidth, offsetHeight } = bubble;
    const needed =
      offsetHeight + Number.parseFloat(getComputedStyle(bubble).rowGap);
    const isBelow =
      box.top < needed &&
      document.documentElement.clientHeight - box.bottom > box.top;
    if (isBelow) root.dataset.side = "below";
    else delete root.dataset.side;

    const left = box.left + (box.width - offsetWidth) / 2;
    const screen = document.documentElement.clientWidth;
    root.style.setProperty(
      "--shift",
      `${shiftInto(left, left + offsetWidth, screen)}px`,
    );
  }

  const changing = new MutationObserver(() => text.set(word.textContent));
  changing.observe(word, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  const measuring = new ResizeObserver(() => {
    // The closed bubble counts for the page's width too.
    place();
    root.style.setProperty("--word", `${drawn.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  text.write(word.textContent);
  measuring.observe(drawn);

  const stopMenu = popMenu(root, {
    trigger,
    menu: bubble,
    item: '[data-slot="bubble-select-choice"]',
    onOpen: place,
    onPick: (choice) => {
      if (choice.getAttribute("aria-checked") !== "true")
        read().onPick(choice.dataset.value!);
    },
  });

  return () => {
    stopMenu();
    changing.disconnect();
    measuring.disconnect();
    root.removeAttribute("data-ready");
  };
}
