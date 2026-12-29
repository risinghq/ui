// A list searched by what is typed, whose rows line up on the match: the same
// letters stand under each other and under the field. The theme's
// match-list.css sets each name out from the match, so the lines are right with
// no script. This script moves a row from one match to the next.

import { milliseconds } from "./css-time.ts";
import { listMotion } from "./flip.ts";
import { motionAllowed } from "./motion.ts";

export type Match<T> = {
  option: T;
  /** The label in three: before the match, the match, and after it. */
  before: string;
  hit: string;
  after: string;
};

/** Letters without case or accents, one for each letter of the text. */
const plain = (text: string) =>
  text
    .split("")
    .map((letter) => letter.normalize("NFD")[0]!.toLowerCase()[0])
    .join("");

/** The options whose label holds `query`, in their own order. */
export function findMatches<T extends { label: string }>(
  options: readonly T[],
  query: string,
): Match<T>[] {
  const wanted = plain(query.trim());

  return options.flatMap((option) => {
    const { label } = option;
    const at = plain(label).indexOf(wanted);
    if (at < 0) return [];
    const end = at + wanted.length;
    return {
      option,
      before: label.slice(0, at),
      hit: label.slice(at, end),
      after: label.slice(end),
    };
  });
}

const slot = (root: HTMLElement, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot=match-list-${name}]`)!;

/** Runs the list in `root`. Returns the stop. */
export function matchList(root: HTMLElement): () => void {
  const rows = slot(root, "rows");
  const band = slot(root, "band");
  /** How wide what stands before the match was, by row. */
  const leads = new WeakMap<Element, number>();
  let bandText = band.textContent;
  let bandWidth = band.offsetWidth;
  let widening: Animation | undefined;
  let isFirst = true;

  const read = (el: HTMLElement, name: string) =>
    getComputedStyle(el).getPropertyValue(name).trim();
  const easing = () => read(rows, "--list-slide-ease") || "ease-out";

  /** Slides a name on the clock its row slides on, so it moves in one line.
   * Slides add up, so one that turns mid-way keeps its speed. */
  const slideLabel = (label: HTMLElement, from: string) =>
    label.animate([{ translate: from }, { translate: "0px" }], {
      duration: milliseconds(read(rows, "--list-slide-duration")),
      easing: easing(),
      composite: "add",
    });

  const line = (row: HTMLElement, away: 1 | -1) => {
    const label = slot(row, "label");
    const lead = slot(row, "before").offsetWidth;
    const was = leads.get(row);
    leads.set(row, lead);
    if (isFirst || was === lead || !motionAllowed()) return;

    const enter = read(root, "--match-list-enter") || "1.25rem";
    slideLabel(
      label,
      was === undefined
        ? `calc(${enter} * ${away})`
        : `${(lead - was) * away}px`,
    );
  };

  const fitBand = () => {
    if (band.textContent === bandText) return;
    bandText = band.textContent;

    // The width it is going to can only be read with no animation on it.
    const shown =
      widening?.playState === "running" ? band.offsetWidth : bandWidth;
    widening?.cancel();
    bandWidth = band.offsetWidth;
    if (shown === bandWidth || !motionAllowed()) return;

    widening = band.animate(
      [{ width: `${shown}px` }, { width: `${bandWidth}px` }],
      {
        duration: milliseconds(read(root, "--_band-duration")),
        easing: easing(),
      },
    );
  };

  const update = () => {
    const away = getComputedStyle(root).direction === "rtl" ? -1 : 1;
    for (const row of rows.querySelectorAll<HTMLElement>("[role=option]"))
      if (!row.inert) line(row, away);
    fitBand();
  };

  update();
  isFirst = false;
  const stopRows = listMotion(rows, { movement: [], waitForRoom: true });
  const observer = new MutationObserver(update);
  observer.observe(root, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  return () => {
    stopRows();
    observer.disconnect();
  };
}
