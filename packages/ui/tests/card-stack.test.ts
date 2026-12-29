import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "card-stack",
  `<style>body { margin: 0 } #pile { width: 200px; height: 80px }</style>
  <div id="pile" tabindex="0">
    <div data-slot="card-stack-card" data-top style="height: 80px"><button>Open</button></div>
  </div>`,
);

/** Opens a pile that notes each throw. */
async function start() {
  const page = await open();
  await page.evaluate(() => {
    const pile = document.getElementById("pile")!;
    const thrown: string[] = [];
    (window as any).thrown = thrown;
    (window as any).kit.cardStack(pile, () => ({
      onThrow: (way: string) => thrown.push(way),
    }));
  });
  return page;
}

it.each([
  ["a long drag", 120, ["right"]],
  ["a short drag", 30, []],
])("%s throws the card or lets it go back", async (_, distance, want) => {
  const page = await start();
  await page.mouse.move(60, 40);
  await page.mouse.down();
  await page.mouse.move(60 + distance, 40, { steps: 6 });
  await page.waitForTimeout(120);
  await page.mouse.up();
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((one) => one.finished)),
  );
  expect(await page.evaluate(() => (window as any).thrown)).toEqual(want);
  expect(
    await page.evaluate(
      () => document.querySelector<HTMLElement>("[data-top]")!.style.transform,
    ),
  ).toBe("");
  await page.close();
});

it("throws once for two quick keys, and leaves the keys in a card alone", async () => {
  const page = await start();
  await page.focus("button");
  await page.keyboard.press("ArrowLeft");
  await page.focus("#pile");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((one) => one.finished)),
  );
  expect(await page.evaluate(() => (window as any).thrown)).toEqual(["left"]);
  await page.close();
});
