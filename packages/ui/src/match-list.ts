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
  let bandWidth = band.offsetWidth;

  const slide = (el: HTMLElement, frames: Keyframe[]) => {
    const style = getComputedStyle(root);
    el.animate(frames, {
      duration: milliseconds(style.getPropertyValue("--match-list-duration")),
      easing: style.getPropertyValue("--ease-out").trim() || "ease-out",
    });
  };

  const line = (row: HTMLElement, isMirrored: boolean) => {
    const label = slot(row, "label");
    const lead = slot(row, "before").offsetWidth;
    const was = leads.get(row);
    leads.set(row, lead);
    if (was === undefined || was === lead || !motionAllowed()) return;

    const moved = (lead - was) * (isMirrored ? -1 : 1);
    const { translate } = getComputedStyle(label);
    const shown = Number.parseFloat(translate) || 0;
    slide(label, [{ translate: `${moved + shown}px` }, { translate: "0px" }]);
  };

  const update = () => {
    const isMirrored = getComputedStyle(root).direction === "rtl";
    for (const row of rows.querySelectorAll<HTMLElement>("[role=option]"))
      if (!row.inert) line(row, isMirrored);

    const width = band.offsetWidth;
    if (width !== bandWidth && motionAllowed())
      slide(band, [{ width: `${bandWidth}px` }, { width: `${width}px` }]);
    bandWidth = width;
  };

  update();
  const stopRows = listMotion(rows, { movement: [] });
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
