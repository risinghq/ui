import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { expect, it } from "vitest";

async function motionCss(): Promise<string> {
  const filename = fileURLToPath(new URL("../src/motion.css", import.meta.url));
  const { code } = await bundleAsync({ filename });
  return code.toString();
}

it("shows a dialog that opens as a popover", async () => {
  const css = await motionCss();
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage();
    await tab.setContent(
      `<style>${css} :root { --enter-duration: 50ms; }</style>` +
        `<button popovertarget="picker">Open</button>` +
        `<dialog id="picker" popover data-enter="scale">Colours</dialog>`,
    );
    const opacity = () =>
      tab.locator("#picker").evaluate((node) => getComputedStyle(node).opacity);

    await tab.getByRole("button", { name: "Open" }).click();
    await expect.poll(opacity, { timeout: 2000 }).toBe("1");

    await tab.keyboard.press("Escape");
    await expect.poll(opacity, { timeout: 2000 }).toBe("0");
  } finally {
    await browser.close();
  }
});
