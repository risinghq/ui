import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "expand",
  `<style>
    body { margin: 0 }
    #card { position: absolute; left: 20px; top: 40px; width: 100px; height: 80px }
    #frame { position: absolute; left: 20px; top: 20px; width: 300px; height: 400px }
    dialog { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0 }
  </style>
  <div id="frame"><button id="card">Open</button>
  <dialog><div data-slot="expand-picture"></div><button id="close">Close</button></dialog></div>`,
);

/** Runs a view that opens from the card, within the frame. */
async function start() {
  const page = await open();
  await page.evaluate(() => {
    const dialog = document.querySelector("dialog")!;
    const asked: string[] = [];
    (window as any).asked = asked;
    (window as any).kit.expand(dialog, () => ({
      from: () => document.getElementById("card"),
      inside: true,
      onDismiss: (reason: string) => asked.push(reason),
    }));
  });
  return {
    page,
    toggle: () =>
      page.evaluate(() =>
        document.querySelector("dialog")!.toggleAttribute("data-open"),
      ),
    isOpen: () => page.evaluate(() => document.querySelector("dialog")!.open),
  };
}

it("starts as the card, ends as the frame, and goes back", async () => {
  const { page, toggle, isOpen } = await start();
  await toggle();
  const first = await page.evaluate(() => {
    const [clip] = document.querySelector("dialog")!.getAnimations();
    return (clip!.effect as KeyframeEffect).getKeyframes()[0]!.clipPath;
  });
  expect(first).toMatch(/^inset\(40px 180px 280px 20px/);

  await page.waitForSelector("dialog:not([data-moving])");
  const box = await page.locator("dialog").boundingBox();
  expect(box).toEqual({ x: 20, y: 20, width: 300, height: 400 });

  await toggle();
  await expect.poll(isOpen).toBe(false);
  await page.close();
});

it("holds the box around it, and gives the focus back", async () => {
  const { page, toggle, isOpen } = await start();
  const isHeld = () =>
    page.evaluate(() => document.getElementById("card")!.inert);

  await page.locator("#card").focus();
  await toggle();
  await page.waitForSelector("dialog:not([data-moving])");
  expect(await isHeld()).toBe(true);

  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => (window as any).asked)).toEqual([
    "escape-key",
  ]);

  await toggle();
  await expect.poll(isOpen).toBe(false);
  expect(await isHeld()).toBe(false);
  expect(await page.evaluate(() => document.activeElement!.id)).toBe("card");
  await page.close();
});

it("stays open when it is opened again halfway through closing", async () => {
  const { page, toggle, isOpen } = await start();
  await toggle();
  await page.waitForSelector("dialog:not([data-moving])");
  await toggle();
  await page.waitForTimeout(80);
  await toggle();
  await page.waitForTimeout(900);
  expect(await isOpen()).toBe(true);
  expect(
    await page.evaluate(() => document.querySelector("dialog")!.inert),
  ).toBe(false);
  await page.close();
});

it("asks to close on Escape and stays until it is told to", async () => {
  const { page, toggle, isOpen } = await start();
  await toggle();
  await page.waitForSelector("dialog:not([data-moving])");
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => (window as any).asked)).toEqual([
    "escape-key",
  ]);
  expect(await isOpen()).toBe(true);
  await page.close();
});
