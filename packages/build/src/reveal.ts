/** Finds content that waits for a scroll or a script and never appears. */
import type { Browser } from "playwright";

/**
 * Runs in the page: scrolls through it as a reader does, then names the text
 * and pictures that stayed transparent while they were on screen.
 */
export async function findNeverShown(): Promise<string[]> {
  const STEP_SHARE = 0.6;
  const STEP_MS = 120;
  /** Longer than any entrance the kit has. */
  const ENTRANCE_MS = 1000;
  const MAX_SECOND_LOOKS = 6;

  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const isOnScreen = (el: Element) => {
    const box = el.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight && box.width > 1;
  };
  const isShown = (el: Element) => {
    let opacity = 1;
    for (let at: Element | null = el; at; at = at.parentElement)
      opacity *= Number(getComputedStyle(at).opacity);
    return opacity > 0.1;
  };

  // Hidden from a screen reader too, it is a state of its own, such as the
  // slides of a carousel that wait their turn.
  const waiting = new Set(
    [...document.querySelectorAll("h1, h2, h3, p, li, img")].filter(
      (el) =>
        (el.matches("img") || el.textContent!.trim()) &&
        el.checkVisibility({ visibilityProperty: true }) &&
        !el.closest("[aria-hidden=true], [inert], [popover], dialog") &&
        !isShown(el),
    ),
  );
  const start = scrollY;

  const height = document.documentElement.scrollHeight;
  for (
    let top = 0;
    top < height && waiting.size;
    top += innerHeight * STEP_SHARE
  ) {
    scrollTo({ top, behavior: "instant" });
    await wait(STEP_MS);
    for (const el of waiting)
      if (isOnScreen(el) && isShown(el)) waiting.delete(el);
  }

  const never: Element[] = [];
  for (const el of [...waiting].slice(0, MAX_SECOND_LOOKS)) {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    await wait(ENTRANCE_MS);
    if (!isShown(el)) never.push(el);
  }
  scrollTo({ top: start, behavior: "instant" });
  if (!never.length) return [];

  const named = never.map((el) =>
    el instanceof HTMLImageElement
      ? el.getAttribute("src")!.slice(0, 60)
      : `"${el.textContent!.trim().slice(0, 32)}"`,
  );
  return [`still transparent after scrolling to it: ${named.join(", ")}`];
}

/**
 * Opens the page with scripts off, as when one fails to load, and names the
 * text that neither time nor a scroll brings in. Timers do not run in such a
 * page, so this side does the waiting.
 */
export async function findScriptOnlyText(
  browser: Browser,
  url: string,
  viewport: { width: number; height: number },
): Promise<string[]> {
  const ENTRANCE_MS = 1000;
  const STEP_MS = 60;

  const page = await browser.newPage({ viewport, javaScriptEnabled: false });
  try {
    await page.goto(url);
    await page.waitForTimeout(ENTRANCE_MS);

    let hidden = await page.evaluate(keepHiddenText);
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    for (
      let top = 0;
      top < height && hidden.length;
      top += viewport.height / 2
    ) {
      await page.evaluate((y) => scrollTo(0, y), top);
      await page.waitForTimeout(STEP_MS);
      hidden = await page.evaluate(keepHiddenText);
    }
    if (!hidden.length) return [];

    const named = hidden.slice(0, 4).map((text) => `"${text.slice(0, 32)}"`);
    return [
      `text that stays hidden when no script runs: ${named.join(", ")}; hide it only under a class the script sets`,
    ];
  } finally {
    await page.close();
  }
}

/** Runs in the page: the text hidden now and at every call before. */
function keepHiddenText(): string[] {
  const store = window as { lookHidden?: Element[] };
  const candidates = store.lookHidden ?? [
    ...document.querySelectorAll("h1, h2, h3, p, li"),
  ];
  store.lookHidden = candidates.filter(
    (el) =>
      el.textContent!.trim() &&
      el.checkVisibility({ visibilityProperty: true }) &&
      !el.checkVisibility({ opacityProperty: true }) &&
      !el.closest("[aria-hidden=true], [inert], [popover], dialog"),
  );
  return store.lookHidden.map((el) => el.textContent!.trim());
}
