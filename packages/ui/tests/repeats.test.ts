import { expect, test } from "vitest";

import { eachFramework } from "./scenes.ts";

eachFramework("repeats", (open) => {
  test("a row shows every plan's cell when they are equal", async () => {
    const page = await open("Repeated");
    const rows = page.locator("tbody tr");
    await expect.poll(() => rows.count()).toBe(3);

    const cells = await rows.evaluateAll((all) =>
      all.map((row) => row.querySelectorAll("td").length),
    );

    expect(cells).toEqual([3, 3, 3]);
    expect(await page.getByRole("cell", { name: "Unlimited" }).count()).toBe(3);
  });
});
