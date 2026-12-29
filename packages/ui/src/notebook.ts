// An open book whose leaves turn around its spine, by a press on a page, a
// swipe, the arrows or its two buttons. The theme's notebook.css turns them.
//
// The markup, inside the root:
//   [data-slot="notebook-book"]
//     [data-slot="notebook-page"]    the first page and the last, which lie still
//     [data-slot="notebook-leaf"]    one per leaf between them, each with two
//       [data-slot="notebook-page"]    its front and its back
//   [data-slot="notebook-turn"]      a button, with data-by of -1 or 1
//   [data-slot="notebook-status"]    says which pages are open
// A turned leaf has data-turned. Each leaf has its own clock, so the next one
// can turn while the last still falls. Pages out of view are inert.

import { swipe } from "./swipe.ts";

export type NotebookOptions = {
  /** Says which pages are open, counted from 1. */
  status: (left: number, count: number) => string;
  /** Runs with the pair of pages that a turn opens, counted from 0. */
  onSpreadChange?: (spread: number) => void;
};

export type Notebook = {
  /** Turns to a pair of pages. It calls nothing back. */
  set: (spread: number) => void;
  stop: () => void;
};

/** How far a swipe goes, in px, before the leaf turns under it. */
const SWIPE = 16;

/** What takes a press itself. */
const PRESSABLE = "a, button, input, select, textarea, label, summary";

/** Runs the book in `root`, open at the leaves already turned. */
export function notebook(
  root: HTMLElement,
  read: () => NotebookOptions,
): Notebook {
  const leaves = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="notebook-leaf"]'),
  ];
  const pages = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="notebook-page"]'),
  ];
  const buttons = [
    ...root.querySelectorAll<HTMLButtonElement>('[data-slot="notebook-turn"]'),
  ];
  const status = root.querySelector('[data-slot="notebook-status"]')!;
  const book = root.querySelector('[data-slot="notebook-book"]')!;
  const listening = new AbortController();
  const options = { signal: listening.signal };
  let spread = leaves.filter((leaf) => "turned" in leaf.dataset).length;
  let hasTurned = false;

  const isRtl = () => getComputedStyle(root).direction === "rtl";

  function draw() {
    leaves.forEach((leaf, i) =>
      leaf.toggleAttribute("data-turned", i < spread),
    );
    pages.forEach((page, i) => {
      page.inert = Math.floor(i / 2) !== spread;
    });
    for (const button of buttons) {
      const next = spread + Number(button.dataset.by);
      const isEnd = next < 0 || next > leaves.length;
      // Disabled for good would drop the focus of who pages with it.
      button.setAttribute("aria-disabled", String(isEnd));
    }
  }

  function set(to: number) {
    const next = Math.min(Math.max(Math.round(to), 0), leaves.length);
    if (next === spread) return;
    spread = next;
    draw();
  }

  function turn(by: number) {
    const before = spread;
    set(spread + by);
    if (spread === before) return;
    status.textContent = read().status(spread * 2 + 1, pages.length);
    read().onSpreadChange?.(spread);
  }

  /** Which way a press at `x` turns: on, on the page read last. */
  function wayAt(x: number) {
    const { left, width } = book.getBoundingClientRect();
    return x > left + width / 2 === !isRtl() ? 1 : -1;
  }

  function click(event: MouseEvent) {
    const target = event.target as Element;
    const button = target.closest<HTMLElement>('[data-slot="notebook-turn"]');
    if (button) return turn(Number(button.dataset.by));
    if (target.closest(PRESSABLE) || !book.contains(target)) return;
    if (!getSelection()?.isCollapsed) return;
    turn(wayAt(event.clientX));
  }

  function key(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.target as Element).closest("input, select, textarea")) return;
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!way) return;
    event.preventDefault();
    turn(isRtl() ? -way : way);
  }

  // The leaf goes once the swipe is clear, and does not wait for its end.
  const stopSwipe = swipe(root, {
    directions: () => ["left", "right"],
    threshold: () => SWIPE,
    accepts: (event) => !(event.target as Element).closest(PRESSABLE),
    onMove(x) {
      if (hasTurned || Math.abs(x) < SWIPE) return;
      hasTurned = true;
      turn(x < 0 === !isRtl() ? 1 : -1);
    },
    onEnd: () => (hasTurned = false),
  });
  root.addEventListener("click", click, options);
  root.addEventListener("keydown", key, options);
  draw();

  return {
    set,
    stop() {
      listening.abort();
      stopSwipe();
    },
  };
}
