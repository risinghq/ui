import { readFileSync } from "node:fs";

import { transform } from "lightningcss";
import { describe, expect, it } from "vitest";

import { THEMES } from "../../theme/src/prefs.ts";
import { checkContrast, uiVisitor } from "../src/index.ts";

const dir = new URL("../../theme/src/", import.meta.url);
const brands = THEMES.filter((theme) => theme !== "rising").map(
  (theme) => `brands/${theme}.css`,
);
const kit = ["tokens.css", ...brands]
  .map((file) => readFileSync(new URL(file, dir), "utf8"))
  .join("\n");

describe("checkContrast", () => {
  it.each(THEMES)("passes every text role in the %s theme", (theme) => {
    const css = transform({
      filename: "kit.css",
      code: Buffer.from(kit),
      minify: true,
      visitor: uiVisitor({
        theme: theme === "rising" ? undefined : theme,
        prune: false,
      }),
    }).code.toString();
    expect(checkContrast(css)).toEqual([]);
  });

  const schemed = `:root {
    color-scheme: light dark;
    --surface: light-dark(#fff, #111);
    --fg: light-dark(#000, #222);
    --fg-muted: rgb(0 0 0 / 0.4);
  }`;
  const summary = (css: string) =>
    checkContrast(css).map(({ fg, scheme, ratio }) => [
      fg,
      scheme,
      Number(ratio.toFixed(2)),
    ]);
  // 40% black over white is #999, 2.85; over #111 it is #0a0a0a, 1.05.
  const expected = [
    ["--fg-muted", "light", 2.85],
    ["--fg", "dark", 1.19],
    ["--fg-muted", "dark", 1.05],
  ];

  it("checks each scheme and lays translucent text over its ground", () => {
    expect(summary(schemed)).toEqual(expected);
  });

  it("reads light-dark() that an older target lowered to variables", () => {
    const lowered = transform({
      filename: "lowered.css",
      code: Buffer.from(schemed),
      minify: true,
      targets: { chrome: 100 << 16 },
    }).code.toString();
    expect(lowered).toContain("--lightningcss-dark");
    expect(summary(lowered)).toEqual(expected);
  });
});
