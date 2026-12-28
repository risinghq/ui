import type { Page } from "playwright";
import { expect, it } from "vitest";

import { clickAt, partPages } from "./part-page.ts";

const UNDO = "[data-slot=done-button-undo]";
const MARK = "[data-slot=done-button-mark]";

const start = partPages(
  "done-button",
  `<span id="root">
    <svg><path data-slot="done-button-shell" /></svg>
    <span data-slot="done-button-face"></span>
    <span data-slot="done-button-kept">Done</span>
    <button data-slot="done-button-undo">Undo</button>
    <button data-slot="done-button-mark">Mark</button>
    <span data-slot="done-button-status" role="status"></span>
  </span>`,
);

/** The page keeps the state, as an app does, and may refuse a change. */
async function open(accepts = true): Promise<Page> {
  const page = await start();
  await page.evaluate((isTaken) => {
    let isDone = false;
    const asked: boolean[] = [];
    const control = (window as any).kit.doneButton(
      document.getElementById("root"),
      () => ({
        isDone,
        doneLabel: "Done",
        undoneLabel: "Not done",
        onChange(next: boolean) {
          asked.push(next);
          if (isTaken) isDone = next;
          control.update();
        },
      }),
    );
    Object.assign(window, { asked });
  }, accepts);
  return page;
}

const seen = (page: Page) =>
  page.evaluate(() => ({
    state: document.getElementById("root")!.dataset.state ?? "rest",
    says: document.querySelector("[role=status]")!.textContent,
    focus: document.activeElement!.textContent,
    asked: (window as any).asked as boolean[],
  }));

it("marks, then undoes, and keeps the focus on the button in use", async () => {
  const page = await open();
  await page.focus(MARK);
  await clickAt(page, MARK, 1000);
  expect(await seen(page)).toMatchObject({
    state: "done",
    says: "Done",
    focus: "Undo",
  });

  await clickAt(page, UNDO, 2000);
  expect(await seen(page)).toEqual({
    state: "rest",
    says: "Not done",
    focus: "Mark",
    asked: [true, false],
  });
  await page.close();
});

it("does not undo with the second press of a double click", async () => {
  const page = await open();
  await clickAt(page, MARK, 1000);
  await clickAt(page, UNDO, 1200);
  expect(await seen(page)).toMatchObject({ state: "done", asked: [true] });
  await page.close();
});

it("stays as it is when the change is refused", async () => {
  const page = await open(false);
  await clickAt(page, MARK, 1000);
  expect(await seen(page)).toMatchObject({
    state: "rest",
    says: "",
    asked: [true],
  });
  await page.close();
});
