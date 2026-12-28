/** Opens a page at the widths between a phone and a desk. */
import type { Browser } from "playwright";

/** 320 is also what a desk window of 1280 leaves at 400% zoom. */
export const WIDTHS = [320, 600, 768, 1024];
const HEIGHT = 900;
const SETTLE_MS = 500;

/**
 * Opens a page of its own for each width: after a resize, Chrome can keep the
 * overflow an animated element had at the old one.
 */
export async function findSidewaysScroll(
  browser: Browser,
  url: string,
  width: number,
): Promise<string[]> {
  const page = await browser.newPage({ viewport: { width, height: HEIGHT } });
  try {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE_MS);
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    return sideways > 1 ? [`the page scrolls sideways by ${sideways} px`] : [];
  } finally {
    await page.close();
  }
}
