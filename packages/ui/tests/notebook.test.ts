import { expect, it } from "vitest";

import { partPages } from "./part-page.ts";

const page = (id: string, more = "") =>
  `<div id="${id}" data-slot="notebook-page">${id}${more}</div>`;

const start = partPages(
  "notebook",
  `<style>
    [data-slot="notebook-book"] { position: relative; width: 400px; height: 200px }
    [data-slot="notebook-page"] { position: absolute; width: 200px; height: 200px }
    #b, #d, #f { left: 200px }
    [inert] { visibility: hidden }
  </style>
  <div id="root">
    <div data-slot="notebook-book">
      ${page("a")}
      <div data-slot="notebook-leaf">${page("b", "<button id='own'>Own</button>")}${page("c")}</div>
      <div data-slot="notebook-leaf">${page("d")}${page("e")}</div>
      ${page("f")}
    </div>
    <button data-slot="notebook-turn" data-by="-1">Previous</button>
    <button data-slot="notebook-turn" data-by="1">Next</button>
    <span data-slot="notebook-status"></span>
  </div>`,
);

it("turns by a press on a page and by the arrows, and stops at the ends", async () => {
  const book = await start();
  await book.evaluate(() => {
    (window as any).kit.notebook(document.getElementById("root"), () => ({
      status: (left: number, count: number) => `${left} of ${count}`,
    }));
  });
  const seen = () =>
    book.evaluate(() => ({
      open: [...document.querySelectorAll('[data-slot="notebook-page"]')]
        .filter((one) => !(one as HTMLElement).inert)
        .map((one) => one.id),
      status: document.querySelector('[data-slot="notebook-status"]')!
        .textContent,
    }));
  expect((await seen()).open).toEqual(["a", "b"]);

  await book.locator("#own").click();
  expect((await seen()).open).toEqual(["a", "b"]);

  await book.locator("#b").click();
  expect(await seen()).toEqual({ open: ["c", "d"], status: "3 of 6" });

  await book.locator('[data-by="1"]').focus();
  await book.keyboard.press("ArrowRight");
  await book.keyboard.press("ArrowRight");
  expect(await seen()).toEqual({ open: ["e", "f"], status: "5 of 6" });
  await book.close();
});
