import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";

import { LineChart } from "../../react/src/chart.tsx";

const require = createRequire(import.meta.url);

it("hides a chart's data table in a 1px box that still reads as a table", async () => {
  const { code } = await bundleAsync({
    filename: fileURLToPath(new URL("./fixtures/app.css", import.meta.url)),
    resolver: {
      resolve: (specifier: string, from: string) =>
        specifier.startsWith(".")
          ? join(dirname(from), specifier)
          : require.resolve(specifier),
    },
  });
  const chart = renderToString(
    createElement(LineChart, {
      title: "Signups by source",
      labels: ["January 2026", "February 2026", "March 2026"],
      series: [
        { name: "Organic search", values: [1200, 1350, 1500] },
        { name: "Paid social", values: [800, 900, 950] },
      ],
    }),
  );
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 400, height: 600 },
    });
    await page.setContent(
      `<style>${code}</style><div style="width: 360px">${chart}</div>`,
    );
    const table = page.getByRole("table", { name: "Signups by source" });
    await expect(
      table.getByRole("rowheader", { name: "March 2026" }).count(),
    ).resolves.toBe(1);
    const hidden = await table.evaluate((el) => {
      const box = el.parentElement!.getBoundingClientRect();
      const { scrollWidth, clientWidth } = document.documentElement;
      return [box.width, box.height, scrollWidth - clientWidth];
    });
    expect(hidden).toEqual([1, 1, 0]);
  } finally {
    await browser.close();
  }
});
