import { readFileSync } from "node:fs";

import { transform } from "lightningcss";
import { describe, expect, it } from "vitest";

import { THEMES } from "../../theme/src/prefs.ts";
import { checkContrast, uiVisitor } from "../src/index.ts";

const dir = new URL("../../theme/src/", import.meta.url);
const kit = ["tokens.css", "themes.css"]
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

  it("checks each scheme and lays translucent text over its ground", () => {
    const css = `:root {
      color-scheme: light dark;
      --surface: light-dark(#fff, #111);
      --fg: light-dark(#000, #222);
      --fg-muted: rgb(0 0 0 / 0.4);
    }`;
    const failures = checkContrast(css).map(({ fg, scheme, ratio }) => [
      fg,
      scheme,
      Number(ratio.toFixed(2)),
    ]);
    // 40% black over white is #999, 2.85; over #111 it is #0a0a0a, 1.05.
    expect(failures).toEqual([
      ["--fg-muted", "light", 2.85],
      ["--fg", "dark", 1.19],
      ["--fg-muted", "dark", 1.05],
    ]);
  });
});
