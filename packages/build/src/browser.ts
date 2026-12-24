/** The Chromium the commands drive. Playwright is the project's own install. */
import type { Browser } from "playwright";

const INSTALL =
  "bun add -d playwright && bunx playwright install chromium-headless-shell";

/** Opens Playwright's Chromium, or the Chrome the machine already has. */
export async function launch(command: string): Promise<Browser> {
  let playwright: typeof import("playwright");
  try {
    playwright = await import("playwright");
  } catch {
    throw new Error(`${command} needs Playwright: ${INSTALL}`);
  }

  try {
    return await playwright.chromium.launch();
  } catch (error) {
    try {
      return await playwright.chromium.launch({ channel: "chrome" });
    } catch {
      throw new Error(`Playwright found no Chromium: ${INSTALL}`, {
        cause: error,
      });
    }
  }
}
