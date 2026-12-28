import { expect, test } from "vitest";

import { useBrowser } from "./browser.ts";

const open = useBrowser();

test("paused motion holds on the next page until the reader restarts it", async () => {
  const page = await open(() => {
    const { h, show, MotionToggle } = window.kit;
    show(() => h(MotionToggle));
  });
  const toggle = page.getByRole("button", { name: "Pause motion" });
  const motion = () =>
    page.evaluate(() => document.documentElement.dataset.motion);
  const nextPagePaints = () =>
    page.evaluate(() => {
      delete document.documentElement.dataset.motion;
      new Function(window.kit.prefsPrePaint())();
    });

  await toggle.click();
  await nextPagePaints();
  expect(await motion()).toBe("off");
  await expect.poll(() => toggle.getAttribute("aria-pressed")).toBe("true");

  await toggle.click();
  await nextPagePaints();
  expect(await motion()).toBeUndefined();
  await expect.poll(() => toggle.getAttribute("aria-pressed")).toBe("false");
});
