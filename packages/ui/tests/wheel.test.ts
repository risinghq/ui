import { fileURLToPath } from "node:url";

import type { Page } from "playwright";
import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const open = partPages(
  "wheel",
  `<style>
    body { margin: 0 }
    [data-slot=wheel] { --wheel-gap: 100px }
    [data-slot=wheel-item] { width: 80px; height: 40px }
  </style>
  <div data-slot="wheel" role="radiogroup" data-loop data-index="0"
    style="--wheel-count: 5; --wheel-start: 0; position: absolute; left: 0; width: 600px">
    ${[0, 1, 2, 3, 4]
      .map(
        (i) => `<button role="radio" data-slot="wheel-item" data-value="${i}"
          aria-checked="${i === 0}" style="--wheel-index: ${i}"></button>`,
      )
      .join("")}
  </div>`,
);

/** Opens a wheel that takes what is picked, unless it refuses, with no motion:
 * what is seen is where it comes to rest. */
async function start({ refuses = false, dir = "ltr" } = {}): Promise<Page> {
  const page = await open();
  await page.addStyleTag({
    path: fileURLToPath(new URL("../../theme/src/wheel.css", import.meta.url)),
  });
  await page.evaluate(
    ([isRefused, way]) => {
      document.documentElement.dataset.motion = "off";
      document.documentElement.dir = way as string;
      const root = document.querySelector<HTMLElement>("[data-slot=wheel]")!;
      const onPick = (value: string) => {
        if (isRefused) return;
        root.dataset.index = value;
        for (const item of root.children)
          item.ariaChecked = String(
            (item as HTMLElement).dataset.value === value,
          );
      };
      (window as any).kit.wheel(root, () => ({ onPick }));
    },
    [refuses, dir] as const,
  );
  return page;
}

/** Where each item in sight is, in px from the middle. */
const places = (page: Page) =>
  page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const items = [...document.querySelectorAll<HTMLElement>("[role=radio]")];
    return Object.fromEntries(
      items
        .filter((item) => getComputedStyle(item).opacity !== "0")
        .map((item) => {
          const { x, width } = item.getBoundingClientRect();
          return [item.dataset.value, Math.round(x + width / 2 - 300)];
        }),
    );
  });

async function drag(page: Page, x: number) {
  await page.mouse.move(300, 20);
  await page.mouse.down();
  await page.mouse.move(300 + x, 20, { steps: 8 });
  // A rest, so that the distance decides and not the speed.
  await page.waitForTimeout(120);
  await page.mouse.up();
}

it("stands the last item before the first when it loops", async () => {
  const page = await start();
  expect(await places(page)).toEqual({
    0: 0,
    1: 100,
    2: 200,
    3: -200,
    4: -100,
  });
  await page.close();
});

it("goes on past the end, not back through the middle", async () => {
  const page = await start();
  await page.focus("[data-value='0']");
  await page.keyboard.press("ArrowLeft");
  expect(await places(page)).toEqual({
    4: 0,
    0: 100,
    1: 200,
    2: -200,
    3: -100,
  });
  expect(
    await page.evaluate(() =>
      document
        .querySelector<HTMLElement>("[data-slot=wheel]")!
        .style.getPropertyValue("--rising-wheel-at"),
    ),
  ).toBe("-1");
  await page.close();
});

it.each([
  ["left to right", "ltr", { 2: 0, 3: 100, 4: 200, 0: -200, 1: -100 }],
  ["right to left", "rtl", { 3: 0, 2: 100, 1: 200, 0: -200, 4: -100 }],
])("picks what a drag brings to the middle, %s", async (_, dir, want) => {
  const page = await start({ dir });
  await drag(page, -190);
  expect(await places(page)).toEqual(want);
  await page.close();
});

it("is dragged by a link in it, which stays where it is", async () => {
  const page = await start();
  await page.evaluate(() => {
    const link = document.createElement("a");
    link.href = "/";
    link.style.cssText = "position: absolute; inset: 0";
    document.querySelector("[data-value='0']")!.append(link);
  });
  await drag(page, -100);
  expect((await places(page))[1]).toBe(0);
  await page.close();
});

it("turns back when the choice is refused", async () => {
  const page = await start({ refuses: true });
  await drag(page, -100);
  expect((await places(page))[0]).toBe(0);
  await page.close();
});
