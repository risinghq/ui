/** Tabs through a page and judges where the focus lands. */
import type { Page } from "playwright";

const TAB_STOPS = 20;

export async function findLostFocus(page: Page): Promise<string[]> {
  const found = new Set<string>();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));

  for (let stop = 0; stop < TAB_STOPS; stop++) {
    await page.keyboard.press("Tab");
    const bad =
      (await page.evaluate(badFocus)) ?? (await page.evaluate(coveredFocus));
    if (bad) found.add(bad);
  }
  return [...found].slice(0, 4).map((bad) => `keyboard: ${bad}`);
}

/**
 * What is wrong with the focused element, if anything: focus a reader cannot
 * see, or no ring to show where it is. Runs in the page.
 */
export function badFocus(): string | undefined {
  const at = document.activeElement;
  if (!at || at === document.body) return undefined;
  const name = `<${at.localName}> "${at.getAttribute("aria-label") ?? at.getAttribute("class") ?? at.textContent?.trim().slice(0, 30) ?? ""}"`;
  // Focus inside a frame belongs to the framed page, which is checked itself.
  if (at.localName === "iframe") return undefined;

  const box = at.getBoundingClientRect();
  const isHidden =
    !at.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
    box.width * box.height < 4;
  const ringOf = (el: Element, pseudo?: string) => {
    const style = getComputedStyle(el, pseudo);
    const outline =
      style.outlineStyle !== "none" &&
      Number.parseFloat(style.outlineWidth) > 0;
    return outline || style.boxShadow !== "none"
      ? `${style.outlineStyle} ${style.outlineWidth} ${style.boxShadow}`
      : undefined;
  };
  if (!isHidden && ringOf(at)) return undefined;

  // A field set in a box, like a chat composer, or a hidden native input in a
  // slider thumb, lets the box draw the ring. A table row link draws it on its
  // ::after, which covers the row. Either counts only when drawn because of the
  // focus, so a shadow the box always has does not pass.
  const boxes: [Element, string?][] = [
    [at, "::before"],
    [at, "::after"],
  ];
  for (let el = at.parentElement; boxes.length < 5 && el; el = el.parentElement)
    boxes.push([el]);

  const focused = boxes.map(([el, pseudo]) => ringOf(el, pseudo));
  (at as HTMLElement).blur();
  const blurred = boxes.map(([el, pseudo]) => ringOf(el, pseudo));
  (at as HTMLElement).focus({ preventScroll: true });
  const isDrawn = boxes.some(
    (_, i) => focused[i] !== undefined && focused[i] !== blurred[i],
  );
  if (isDrawn) return undefined;

  return isHidden
    ? `focus lands on hidden ${name}`
    : `focus shows no ring on ${name}`;
}

/**
 * Names the focused element when a bar that stays on screen covers all of it.
 * Runs in the page.
 */
function coveredFocus(): string | undefined {
  const at = document.activeElement;
  if (!at || at === document.body || at.localName === "iframe") return;

  const staysOnScreen = (el: Element) => {
    for (let up: Element | null = el; up; up = up.parentElement)
      if (/fixed|sticky/.test(getComputedStyle(up).position)) return true;
    return false;
  };
  const isCoveredAt = (x: number, y: number) => {
    const top = document.elementFromPoint(x, y);
    return (
      !!top && !at.contains(top) && !top.contains(at) && staysOnScreen(top)
    );
  };

  const { left, right, top, bottom } = at.getBoundingClientRect();
  const inset = 2;
  const points = [
    [(left + right) / 2, (top + bottom) / 2],
    [left + inset, top + inset],
    [right - inset, top + inset],
    [left + inset, bottom - inset],
    [right - inset, bottom - inset],
  ] as const;
  if (!points.every(([x, y]) => isCoveredAt(x, y))) return;

  const name = at.getAttribute("aria-label") ?? at.textContent?.trim();
  return `focus lands behind a bar on <${at.localName}> "${name?.slice(0, 30)}"; set scroll-padding`;
}
