import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const start = partPages(
  "bubble-select",
  `<style>
    body { margin: 0 }
    #root { position: absolute; inset-inline-start: 0; inline-size: 80px }
    [role=menu] { position: absolute; inline-size: 200px; block-size: 60px; row-gap: 8px }
  </style>
  <span id="root">
    <button data-slot="bubble-select-trigger">
      <span data-slot="bubble-select-word">Low</span>
      <span data-slot="bubble-select-moving"><span data-slot="letters"></span></span>
    </button>
    <span data-slot="bubble-select-bubble" role="menu" inert>
      <button data-slot="bubble-select-choice" data-value="low" aria-checked="true">Low</button>
    </span>
  </span>`,
);

it.each([
  ["above", 400, undefined],
  ["below, with no room above", 0, "below"],
])("opens %s, and between the screen's edges", async (_side, top, side) => {
  const page = await start();
  const placed = await page.evaluate((from) => {
    const root = document.getElementById("root")!;
    root.style.top = `${from}px`;
    (window as any).kit.bubbleSelect(root, () => ({ onPick() {} }));
    root.querySelector("button")!.click();
    return {
      side: root.dataset.side,
      shift: root.style.getPropertyValue("--shift"),
    };
  }, top);
  // 200 px around the middle of an 80 px button reach 60 px past the edge.
  expect(placed).toEqual({ side, shift: "68px" });
  await page.close();
});
