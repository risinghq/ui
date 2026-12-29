import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const start = partPages(
  "title-bar",
  `<div id="root" style="column-gap: 8px">
    <svg><path data-slot="title-bar-edge" /><path data-slot="title-bar-ground" /></svg>
    <button data-slot="title-bar-back">Back</button>
    <div data-slot="title-bar-subject">Title</div>
    <button data-slot="title-bar-action" data-value="pin">Pin</button>
    <button data-slot="title-bar-action" data-value="share">Share</button>
    <button data-slot="title-bar-more">Actions</button>
  </div>`,
);

it("swaps the way back for the actions, and gives the focus back on Escape", async () => {
  const page = await start();
  await page.evaluate(() => {
    const picked: string[] = [];
    Object.assign(window, { picked });
    (window as any).kit.titleBar(document.getElementById("root"), () => ({
      onSelect: (value: string) => picked.push(value),
    }));
  });
  const reachable = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("button")]
        .filter((button) => !button.inert)
        .map((button) => button.textContent),
    );
  expect(await reachable()).toEqual(["Back", "Actions"]);

  await page.getByText("Actions").click();
  expect(await reachable()).toEqual(["Pin", "Share", "Actions"]);

  await page.getByText("Share").click();
  expect(await page.evaluate(() => (window as any).picked)).toEqual(["share"]);

  await page.keyboard.press("Escape");
  expect(await reachable()).toEqual(["Back", "Actions"]);
  const focused = () =>
    page.evaluate(() => document.activeElement!.textContent);
  expect(await focused()).toBe("Actions");
  await page.close();
});
