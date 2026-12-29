import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "orbit-picker",
  `<div id="orbit">
    <button role="radio" data-value="a" aria-checked="true" style="--orbit-picker-seat: 0">a</button>
    <button role="radio" data-value="b" aria-checked="false" style="--orbit-picker-seat: 0">b</button>
    <button role="radio" data-value="c" aria-checked="false" style="--orbit-picker-seat: 1">c</button>
  </div>`,
);

it("gives the seat of the chosen item to the one that leaves the middle", async () => {
  const page = await open();
  await page.evaluate(() => {
    const root = document.getElementById("orbit")!;
    const onPick = (value: string) => {
      for (const item of root.children)
        item.ariaChecked = String(
          (item as HTMLElement).dataset.value === value,
        );
    };
    (window as any).kit.orbitPicker(root, () => ({ onPick }));
  });
  const seats = () =>
    page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll<HTMLElement>("[aria-checked=false]")].map(
          (item) => [
            item.dataset.value,
            item.style.getPropertyValue("--orbit-picker-seat").trim(),
          ],
        ),
      ),
    );

  await page.click("[data-value=c]");
  expect(await seats()).toEqual({ a: "1", b: "0" });
  await page.click("[data-value=b]");
  expect(await seats()).toEqual({ a: "1", c: "0" });
  await page.close();
});
