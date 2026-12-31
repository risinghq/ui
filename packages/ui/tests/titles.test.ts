import { expect, test } from "vitest";

import { eachFramework } from "./scenes.ts";

eachFramework("titles", (open) => {
  test("a heading of any level shows its text", async () => {
    const page = await open("Titled");
    const headings = page.getByRole("heading");
    await expect.poll(() => headings.count()).toBe(4);

    const shown = await headings.evaluateAll((all) =>
      all.map((one) => `${one.tagName} ${one.textContent}`),
    );

    expect(shown).toEqual([
      "H1 Sell more",
      "H3 How it works",
      "H4 Orders",
      "H2 Start today",
    ]);
  });
});
