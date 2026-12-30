import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "screens",
  `<div id="root">
    <div data-slot="screen" data-active>One</div>
    <div data-slot="screen" style="height: 20px; overflow: auto"><p style="height: 200px">Two</p></div>
    <div data-slot="screen">Three</div>
  </div>`,
);

it("tells which way the reader goes, and starts a screen at its top", async () => {
  const page = await open();
  const result = await page.evaluate(async () => {
    const root = document.getElementById("root")!;
    const all = [...root.children] as HTMLElement[];
    (window as any).kit.screens(root);

    const show = async (index: number) => {
      for (const screen of all)
        screen.toggleAttribute("data-active", screen === all[index]);
      await Promise.resolve();
      return root.dataset.way;
    };
    const ways = [await show(2), await show(0)];
    all[1]!.scrollTop = 50;
    ways.push(await show(1));
    return { ways, top: all[1]!.scrollTop };
  });
  expect(result).toEqual({ ways: ["forward", "back", "forward"], top: 0 });
  await page.close();
});
