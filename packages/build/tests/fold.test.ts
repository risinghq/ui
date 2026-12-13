import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import { foldConstants } from "../src/fold.ts";

describe("foldConstants", () => {
  it("inlines a token set once on :root and computes the result", () => {
    const css = `
      @layer tokens { :root { --step: 2.75rem; --gap: var(--step); } }
      .a { height: calc(var(--gap) * .8); margin: var(--missing, var(--step)); }
    `;
    expect(foldConstants(css)).toBe(
      "@layer tokens;.a{height:2.2rem;margin:var(--missing,2.75rem)}",
    );
  });

  it("keeps a token that another rule, scheme or condition sets", () => {
    const css = `
      :root { --a: 1px; --b: 2px; --c: 3px; }
      .dark { --a: 9px; }
      @media (width > 40rem) { :root { --b: 9px; } }
      .x :root { --c: 9px; }
      .x { padding: var(--a) var(--b) var(--c); }
    `;
    expect(foldConstants(css)).toContain(
      ".x{padding:var(--a) var(--b) var(--c)}",
    );
  });

  it("keeps a token named in keep, registered, or resolving to another var", () => {
    const css = `
      @property --angle { syntax: "<angle>"; inherits: true; initial-value: 0deg; }
      :root { --inline: 10px; --angle: 45deg; --hue: var(--outside); --pad: 1px; }
      .x { margin: var(--inline); rotate: var(--angle); color: hsl(var(--hue) 50% 50%); padding: var(--pad); }
    `;
    const out = foldConstants(css, { keep: new Set(["--inline"]) });
    expect(out).toContain("margin:var(--inline)");
    expect(out).toContain("rotate:var(--angle)");
    expect(out).toContain("var(--hue)");
    expect(out).toContain("padding:1px");
  });

  it("keeps a token when inlining would grow the sheet", () => {
    const value = "0 1px 2px oklch(0% 0 0/.1),0 8px 24px oklch(0% 0 0/.12)";
    const css = `:root{--shadow:${value}}.a{box-shadow:var(--shadow)}.b{box-shadow:var(--shadow);color:red}.c{box-shadow:var(--shadow);color:#00f}`;
    expect(foldConstants(css)).toContain("--shadow:");
  });

  it("keeps a token a read would join to the next identifier", () => {
    const css = `:root{--n:2}.a{width:calc(var(--n)px)}`;
    expect(foldConstants(css)).toContain("--n:2");
  });

  it("keeps the ads app's built sheet within its byte budget", () => {
    // ads.css is the sheet ads.rising.sh ships, pruned by uiVisitor.
    const css = readFileSync(new URL("fixtures/ads.css", import.meta.url));
    const folded = foldConstants(css.toString());
    expect(css.length).toBe(28_719);
    expect(folded.length).toBeLessThanOrEqual(25_163);
    expect(gzipSync(folded, { level: 9 }).length).toBeLessThanOrEqual(5_654);
  });
});
