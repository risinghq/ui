// Changes a text letter by letter: what both texts share slides to its new
// place, the rest leaves upwards while the new letters rise in. The theme's
// letters.css paints it.
//
// The element is drawn here, so a framework renders it empty. It is a picture
// of the text: say the text itself beside it, or name the control.

import { still } from "./progress-work.ts";

export type Letters = {
  /** Moves to `text`, from wherever a change still running has got to. */
  set: (text: string) => void;
  /** Shows `text` at once. */
  write: (text: string) => void;
};

/** Scripts whose letters stand apart, so one can move without its neighbours. */
const SEPARATE_LETTERS =
  /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{N}\p{P}\p{S}\p{Zs}]*$/u;

/** The pieces of `text` that may move alone. A joined script is one piece. */
export function splitLetters(text: string): string[] {
  return SEPARATE_LETTERS.test(text) ? [...text.normalize()] : [text];
}

/** How many pieces two texts share at their start, and then at their end. */
export function sharedEnds(before: string[], after: string[]) {
  const most = Math.min(before.length, after.length);
  let start = 0;
  while (start < most && before[start] === after[start]) start++;
  let end = 0;
  while (end < most - start && before.at(-1 - end) === after.at(-1 - end))
    end++;
  return { start, end };
}

function cell(char: string): HTMLElement {
  const el = document.createElement("span");
  el.dataset.slot = "letters-cell";
  el.textContent = char;
  return el;
}

/** Draws the letters of `el`, a [data-slot="letters"]. */
export function letters(el: HTMLElement): Letters {
  let cells: HTMLElement[] = [];
  let shown = "";

  function write(text: string) {
    shown = text;
    cells = splitLetters(text).map(cell);
    el.replaceChildren(...cells);
  }

  /** Lets a cell go from where it is now, and takes it out once unseen. */
  async function leave(one: HTMLElement, middle: number, index: number) {
    one.style.left = `${middle - one.offsetWidth / 2}px`;
    one.style.setProperty("--index", String(index));
    one.setAttribute("data-old", "");
    await still(one);
    one.remove();
  }

  function set(text: string) {
    if (text === shown) return;
    const after = splitLetters(text);
    const { start, end } = sharedEnds(splitLetters(shown), after);
    const old = cells.slice(start, cells.length - end);
    const tail = cells.slice(cells.length - end);
    const kept = [...cells.slice(0, start), ...tail];
    const arriving = after.slice(start, after.length - end).map(cell);

    // A pressed button is scaled, and so are the places read from the screen.
    const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const middleOf = (one: HTMLElement) => {
      const { left, width } = one.getBoundingClientRect();
      return (left + width / 2) / scale;
    };
    const wasAt = new Map(
      [...old, ...kept].map((one) => [one, middleOf(one)] as const),
    );

    arriving.forEach((one, i) => {
      one.style.setProperty("--index", String(i));
      one.setAttribute("data-new", "");
      el.insertBefore(one, tail[0] ?? null);
    });
    for (const one of old) one.style.position = "absolute";
    const edge = el.getBoundingClientRect().left / scale;
    old.forEach((one, i) => void leave(one, wasAt.get(one)! - edge, i));

    // Each kept cell is held where it was, and let go to slide.
    for (const one of kept) one.style.removeProperty("--shift");
    for (const one of kept) one.setAttribute("data-held", "");
    const shifts = kept.map((one) => wasAt.get(one)! - middleOf(one));
    kept.forEach((one, i) =>
      one.style.setProperty("--shift", `${shifts[i]}px`),
    );
    void el.offsetWidth;
    for (const one of kept) one.removeAttribute("data-held");
    for (const one of arriving) one.removeAttribute("data-new");

    cells = [...cells.slice(0, start), ...arriving, ...tail];
    shown = text;
  }

  return { set, write };
}
