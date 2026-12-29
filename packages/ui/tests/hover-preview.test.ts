import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const start = partPages(
  "hover-preview",
  `<style>
    #root { position: relative; margin-top: 200px; display: flex; gap: 40px }
    [data-slot="hover-preview-item"] { width: 80px; height: 30px }
    [data-slot="hover-preview-card"] { position: absolute; width: 60px; height: 60px; pointer-events: none }
  </style>
  <button id="before">Before</button>
  <div id="root">
    <button data-slot="hover-preview-item" id="one">One</button>
    <button data-slot="hover-preview-item" id="two">Two</button>
    <div data-slot="hover-preview-card"><div data-slot="hover-preview-face">
      <span data-slot="hover-preview-picture">1</span>
      <span data-slot="hover-preview-picture">2</span>
    </div></div>
  </div>`,
);

it("stays open from item to item, and returns to the focused one", async () => {
  const page = await start();
  await page.evaluate(() => {
    const root = document.getElementById("root")!;
    const log: string[] = [];
    Object.assign(window, { log });
    new MutationObserver(() => {
      const picture = root.querySelector(
        '[data-slot="hover-preview-picture"][data-active]',
      );
      const now = "open" in root.dataset ? picture!.textContent! : "shut";
      if (log.at(-1) !== now) log.push(now);
    }).observe(root, { attributes: true, subtree: true });
    (window as any).kit.hoverPreview(root);
  });
  const log = () => page.evaluate(() => (window as any).log as string[]);

  await page.hover("#one");
  await page.hover("#two");
  expect(await log()).toEqual(["1", "2"]);

  await page.focus("#before");
  await page.keyboard.press("Tab");
  await expect.poll(log).toEqual(["1", "2", "1"]);

  await page.mouse.move(400, 5);
  await page.hover("#two");
  await page.mouse.move(400, 5);
  await expect.poll(log).toEqual(["1", "2", "1", "2", "1"]);

  await page.keyboard.press("Escape");
  await expect.poll(log).toEqual(["1", "2", "1", "2", "1", "shut"]);
  await page.close();
});

it("keeps the card on the item a finger pressed, until a press elsewhere", async () => {
  const page = await start();
  const states = await page.evaluate(async () => {
    const root = document.getElementById("root")!;
    (window as any).kit.hoverPreview(root);
    const tap = async (id: string) => {
      const target = document.getElementById(id)!;
      target.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          pointerType: "touch",
        }),
      );
      (document.activeElement as HTMLElement).blur();
      target.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
      await new Promise((done) => setTimeout(done, 300));
      return "open" in root.dataset;
    };
    return [await tap("one"), await tap("two"), await tap("before")];
  });

  expect(states).toEqual([true, true, false]);
  await page.close();
});
