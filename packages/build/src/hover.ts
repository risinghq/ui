/** Points at a page's controls and watches whether anything around them moves. */
import type { Page } from "playwright";

const MAX_CONTROLS = 12;
const SETTLE_MS = 250;

export async function findHoverShifts(page: Page): Promise<string[]> {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const count = await page.evaluate(markControls, MAX_CONTROLS);
  const shifting: string[] = [];

  for (let index = 0; index < count; index++) {
    const at = await page.evaluate(measureAround, index);
    if (!at) continue;

    await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(SETTLE_MS);
    const after = await page.evaluate(measureAround, index);
    if (after && after.layout !== at.layout) shifting.push(`"${at.name}"`);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(SETTLE_MS);
  }
  await page.evaluate(() => {
    delete (window as { lookControls?: Element[] }).lookControls;
  });

  if (!shifting.length) return [];
  return [
    `pointing at a control moves what is around it: ${shifting.slice(0, 4).join(", ")}; change its colour or transform, not its size`,
  ];
}

/** Runs in the page: keeps one visible control of each kind, by its classes. */
function markControls(max: number): number {
  const kinds = new Map<string, Element>();
  for (const el of document.querySelectorAll("a, button, [role=button]")) {
    const box = el.getBoundingClientRect();
    const isInView = box.top >= 0 && box.bottom <= innerHeight && box.width > 1;
    const kind = `${el.localName} ${el.getAttribute("class")} ${el.getAttribute("data-slot")}`;
    if (isInView && !kinds.has(kind)) kinds.set(kind, el);
  }
  const controls = [...kinds.values()].slice(0, max);
  (window as { lookControls?: Element[] }).lookControls = controls;
  return controls.length;
}

/**
 * Runs in the page: where a control is, and the layout of the boxes around it.
 * An offset leaves out transforms, which move nothing else.
 */
function measureAround(index: number) {
  const control = (window as { lookControls?: Element[] }).lookControls![
    index
  ] as HTMLElement;
  const box = control.getBoundingClientRect();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  if (!control.contains(document.elementFromPoint(x, y))) return;

  const parent = control.parentElement!;
  const around = [parent, ...parent.children].filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el !== control &&
      !/absolute|fixed/.test(getComputedStyle(el).position),
  );
  return {
    x,
    y,
    name: (control.innerText || control.ariaLabel || control.localName)
      .trim()
      .slice(0, 32),
    // A box with no size takes no room, such as a menu mounted unopened.
    layout: around
      .filter((el) => el.offsetWidth && el.offsetHeight)
      .map((el) =>
        [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight].join(),
      )
      .join(" "),
  };
}
