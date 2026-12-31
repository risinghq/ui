import { mkdtempSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync, transform } from "lightningcss";
import { describe, expect, it } from "vitest";

import { type UiCssOptions, uiVisitor } from "../src/index.ts";

/** A content folder holding one markup file. */
function content(markup: string): Pick<UiCssOptions, "content" | "cwd"> {
  const cwd = mkdtempSync(join(tmpdir(), "ui-build-"));
  writeFileSync(join(cwd, "page.html"), markup);
  return { content: ["*.html"], cwd };
}

function compile(
  css: string,
  options: Omit<UiCssOptions, "content" | "cwd">,
  markup: string,
) {
  const visitor = uiVisitor({ ...options, ...content(markup) });
  return transform({
    filename: "a.css",
    code: Buffer.from(css),
    minify: true,
    visitor,
  }).code.toString();
}

describe("uiVisitor", () => {
  it("resolves the pinned theme and context to :root and drops the others", () => {
    const css = `
      [data-theme="growth"] { --hue: 150; color: var(--hue); }
      [data-theme="stage"] { --hue: 30; color: var(--hue); }
      [data-context="app"] .card { padding: 1px; }
      [data-context="site"] .card { padding: 2px; }
      [data-context]:not(html) { font-size: 1rem; }
    `;
    expect(
      compile(css, { theme: "growth", context: "app" }, `<div class="card">`),
    ).toBe(":root{--hue:150;color:var(--hue)}:root .card{padding:1px}");
  });

  it("keeps the context selectors the markup sets when context is false", () => {
    const css = `
      :root, [data-context="site"] { --gap: 2px; }
      [data-context="app"] { --gap: 1px; }
      .card { padding: var(--gap); }
    `;
    expect(
      compile(
        css,
        { context: false },
        `<html data-context="app"><div class="card">`,
      ),
    ).toBe(
      ":root{--gap:2px}[data-context=app]{--gap:1px}.card{padding:var(--gap)}",
    );
  });

  it("keeps declarations lightningcss does not parse", () => {
    const css = `p { text-wrap: pretty; --unused: 1px; scrollbar-width: none }`;
    expect(compile(css, {}, "<p>")).toBe(
      "p{text-wrap:pretty;scrollbar-width:none}",
    );
  });

  it("keeps the themes a reader can choose when theme is false", () => {
    const css = `[data-theme="growth"] .card { color: red } .gone { color: blue }`;
    expect(
      compile(
        css,
        { theme: false },
        `<html data-theme="growth"><b class="card">`,
      ),
    ).toBe("[data-theme=growth] .card{color:red}");
  });

  it("drops every theme when none is pinned", () => {
    expect(
      compile(`[data-theme] { color: red } a { color: blue }`, {}, "<a>"),
    ).toBe("a{color:#00f}");
  });

  it("drops selectors whose class, data attribute or tag the content never names", () => {
    const css = `
      .used, .unused { color: red }
      [data-slot="button"] { color: blue }
      [data-slot="dialog"] { color: green }
      table td { color: red }
      .used:is(.unused, .other) { color: blue }
      .used:not(.unused) { color: green }
      [aria-pressed="true"] { color: red }
      .used[data-v-0e2add11] { color: green }
      .unused[data-v-0e2add11] { color: red }
      .used.svelte-1x2y3z { color: green }
      .unused.svelte-1x2y3z { color: red }
      @media (width > 1px) { .unused { color: red } }
    `;
    const markup = `<button class="used other" data-slot="button" aria-pressed="true">`;
    expect(compile(css, {}, markup)).toBe(
      ".used{color:red}[data-slot=button]{color:#00f}.used.other{color:#00f}" +
        ".used:not(.unused){color:green}[aria-pressed=true]{color:red}" +
        ".used[data-v-0e2add11]{color:green}" +
        ".used.svelte-1x2y3z{color:green}",
    );
  });

  it("keeps a utility class when the content holds each of its words", () => {
    const css = `
      .sm\\:hover\\:mt-2 { margin: 0 }
      .bg-fg\\/90 { color: red }
      .sm\\:hover\\:mt-4 { margin: 1px }
    `;
    expect(compile(css, {}, `<p class="sm:hover:mt-2 bg-fg/90">`)).toBe(
      String.raw`.sm\:hover\:mt-2{margin:0}.bg-fg\/90{color:red}`,
    );
  });

  it("keeps a slot whose name a script joins from a component and a part", () => {
    const css = `
      [data-slot="command-item-icon"] { color: red }
      [data-slot="command-group"] { color: blue }
      [data-slot="command-list"] { color: red }
      [data-slot="slot-component"] { color: green }
    `;
    const markup = `<div data-slot><script>
      const list = [];
      slot({component:"command",group:part()},"item-icon")
    </script>`;
    expect(compile(css, {}, markup)).toBe(
      "[data-slot=command-item-icon]{color:red}" +
        "[data-slot=command-group]{color:#00f}",
    );
  });

  it("keeps a slot only where the content sets data-slot to it", () => {
    const css = `
      [data-slot="card"] { color: red }
      [data-slot="menu"] { color: green }
      [data-slot="tabs"] { color: blue }
      [data-slot="label"] { color: red }
      [data-slot="label-icon"] { color: red }
    `;
    const written = `<p data-slot=card>
      <script>
        h("p", {"data-slot":"menu"}, "label");
        el.setAttribute("data-slot", "tabs");
        const label = { icon: el.getAttribute("data-slot") };
        el.querySelector("[data-slot]");
      </script>`;
    const literal =
      "[data-slot=card]{color:red}[data-slot=menu]{color:green}" +
      "[data-slot=tabs]{color:#00f}";
    expect(compile(css, {}, written)).toBe(literal);

    const computed = `${written}<script>el.dataset.slot = pick()</script>`;
    expect(compile(css, {}, computed)).toBe(
      `${literal}[data-slot=label],[data-slot=label-icon]{color:red}`,
    );
  });

  it("keeps names a script builds from a prefix or a dataset key", () => {
    const css = `
      .cal-day { color: red }
      .tone-warm { color: blue }
      .calendar { color: green }
      [data-size="step-2"] { color: red }
      [data-row-open] { color: blue }
      [data-invalid] { color: green }
      [data-unused] { color: red }
    `;
    const markup = `<div data-size><script>
      el.className = \`cal-\${part}\` + " " + "tone-" + tone;
      el.dataset.size = \`step-\${n}\`;
      el.dataset.rowOpen = "";
      el.toggleAttribute(\`data-\${status}\`, status === "invalid");
    </script>`;
    expect(compile(css, {}, markup)).toBe(
      ".cal-day{color:red}.tone-warm{color:#00f}[data-size=step-2]{color:red}" +
        "[data-row-open]{color:#00f}[data-invalid]{color:green}",
    );
  });

  it("keeps a dead argument that sets a pseudo-class's specificity", () => {
    const css = `
      :is(#gone, .used) { color: red }
      :is(.gone, span.used) { color: blue }
      :not(.used, a.gone) { color: green }
      :not(.other, .gone) { color: red }
      :not(.used, .a .gone, .b .gone) { color: blue }
      .used:where(:not(.gone)) { color: red }
      .other :where(:not(.gone)) { color: red }
    `;
    const markup = `<span class="used other">`;
    expect(compile(css, {}, markup)).toBe(
      ":is(#gone,.used){color:red}:is(span.used){color:#00f}" +
        ":not(.used,a.gone){color:green}:not(.other){color:red}" +
        ":not(.used,.a .gone){color:#00f}" +
        ".used,.other :where(:not(.gone)){color:red}",
    );
  });

  it("drops custom properties, keyframes and @property rules nothing reads", () => {
    const css = `
      @property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
      @property --unused { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
      @keyframes spin { to { rotate: var(--angle) } }
      @keyframes fade { to { opacity: 0 } }
      :root { --a: var(--b); --b: 1px; --c: var(--d); --d: 2px; --e: 3px; }
      .x { margin: var(--a); animation: spin 1s; }
    `;
    expect(compile(css, {}, `<i class="x" style="--e: 1px">`)).toBe(
      '@property --angle{syntax:"<angle>";inherits:false;initial-value:0deg}' +
        "@keyframes spin{to{rotate:var(--angle)}}" +
        ":root{--a:var(--b);--b:1px;--e:3px}.x{margin:var(--a);animation:1s spin}",
    );
  });

  it("keeps the custom properties whose names a script builds", () => {
    const css = `
      @property --split-near { syntax: "<number>"; inherits: false; initial-value: 0; }
      .x { --split-near: 1; --splitter: 2; --card-hold: 1s; --hold: 2s; }
    `;
    const markup = `<i class="x"><script>
      style.getPropertyValue(\`--split-\${name}\`);
      style.getPropertyValue(\`--\${look.name}-hold\`);
    </script>`;
    expect(compile(css, {}, markup)).toBe(
      '@property --split-near{syntax:"<number>";inherits:false;initial-value:0}' +
        ".x{--split-near:1;--card-hold:1s}",
    );
  });

  it("keeps a keyframes rule only a nested at-rule names", () => {
    const css = `
      @keyframes glow { to { opacity: 1 } }
      @keyframes gone { to { opacity: 0 } }
      .x { @media (prefers-reduced-motion: no-preference) { animation: glow 1s; } }
    `;
    const out = compile(css, {}, `<i class="x">`);
    expect(out).toContain("@keyframes glow");
    expect(out).not.toContain("@keyframes gone");
  });

  it("drops a :root custom property a later :root rule in the same or a later layer sets again", () => {
    const css = `
      @layer tokens {
        :root { --gap: 1px; --pad: 1px; }
        @media (width > 40rem) { :root { --gap: 2px; } }
        [data-context="app"] { --gap: 3px; }
        @media (width > 60rem) { :root { --pad: 4px; } }
      }
      @layer other { :root { --pad: 9px; } }
      .x { gap: var(--gap); padding: var(--pad); }
    `;
    expect(compile(css, { context: "app" }, `<p class="x">`)).toBe(
      "@layer tokens{:root{--gap:3px}}" +
        "@layer other{:root{--pad:9px}}.x{gap:var(--gap);padding:var(--pad)}",
    );
  });

  it("compiles a brand layer onto :root and drops what it sets again", () => {
    const css = `
      @layer tokens, brand;
      @layer brand {
        [data-theme="x"], [data-theme="x"] [data-context] { --hue: 2; }
        [data-theme="y"] { --hue: 3; }
      }
      @layer tokens { :root { --hue: 1; --pad: 1px; } }
      .x { color: hsl(var(--hue) 50% 50%); padding: var(--pad); }
    `;
    expect(compile(css, { theme: "x", context: "app" }, `<p class="x">`)).toBe(
      "@layer tokens{:root{--pad:1px}}@layer brand{:root{--hue:2}}" +
        ".x{color:hsl(var(--hue) 50% 50%);padding:var(--pad)}",
    );
  });

  it("drops a layered declaration an unlayered rule always sets over", () => {
    const css = `
      @layer base {
        html { color-scheme: light dark; }
        h1, h2 { font-weight: 600; line-height: 1.25; }
        .hero h1 { font-size: 3rem; color: red; }
        .lead { color: gray !important; max-width: 40ch; }
        .lead::first-line { color: blue; }
      }
      :root { color-scheme: dark; }
      h1 { font-weight: 500; font-size: 4rem; }
      h2 { font-weight: 500; }
      @media (width < 30rem) { h1 { line-height: 1; } }
      .lead { color: black; max-width: 30ch; }
    `;
    expect(compile(css, {}, `<h1 class="hero"><h2><p class="lead">`)).toBe(
      "@layer base{h1,h2{line-height:1.25}.hero h1{color:red}" +
        ".lead{color:gray!important}.lead:first-line{color:#00f}}" +
        ":root{color-scheme:dark}h1{font-size:4rem;font-weight:500}h2{font-weight:500}" +
        "@media (width<30rem){h1{line-height:1}}.lead{color:#000;max-width:30ch}",
    );
  });

  it("keeps layered declarations when an unlayered one reverts to the layers", () => {
    const css = `
      @layer base { h1 { font-weight: 600; } }
      h1 { font-weight: 500; }
      .x { color: revert-layer; }
    `;
    expect(compile(css, {}, `<h1 class="x">`)).toBe(
      "@layer base{h1{font-weight:600}}h1{font-weight:500}.x{color:revert-layer}",
    );
  });

  it("drops a layered :root custom property an unlayered :root rule sets", () => {
    const css = `
      @layer tokens {
        :root { --gray: #888; --fg: var(--gray); --bg: #fff; --line: #ccc !important; }
        @media (prefers-color-scheme: dark) { :root { --fg: #eee; } }
      }
      :root { --fg: #111; --line: #000; }
      @media print { :root { --bg: #ffe; } }
      .x { color: var(--fg); background: var(--bg); border-color: var(--line); }
    `;
    expect(compile(css, {}, `<p class="x">`)).toBe(
      "@layer tokens{:root{--bg:#fff;--line:#ccc!important}}" +
        ":root{--fg:#111;--line:#000}@media print{:root{--bg:#ffe}}" +
        ".x{color:var(--fg);background:var(--bg);border-color:var(--line)}",
    );
  });

  it("prints kept values exactly as written", () => {
    const css = `[data-theme="growth"] { --border: color-mix(in oklch, var(--fg) 9%, red); --fg: #000; }
      .x { border-color: var(--border); }`;
    expect(compile(css, { theme: "growth" }, `<b class="x">`)).toBe(
      ":root{--border:color-mix(in oklch, var(--fg) 9%, red);--fg:#000}.x{border-color:var(--border)}",
    );
  });

  it("compiles the kit's theme down to what a page uses", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ui-theme-"));
    const theme = relative(
      dir,
      fileURLToPath(new URL("../../theme/src", import.meta.url)),
    );
    const filename = join(dir, "app.css");
    writeFileSync(
      filename,
      `@import "${theme}/index.css";\n@import "${theme}/components.css";\n`,
    );
    const require = createRequire(import.meta.url);
    const options = {
      filename,
      minify: true,
      resolver: {
        resolve: (specifier: string, from: string) =>
          specifier.startsWith(".")
            ? join(dirname(from), specifier)
            : require.resolve(specifier),
      },
    };
    const full = (await bundleAsync(options)).code.toString();
    const visitor = uiVisitor({
      theme: "growth",
      context: "app",
      ...content(
        `<button data-slot="button" data-variant="primary">Save</button>`,
      ),
    });
    const lean = (await bundleAsync({ ...options, visitor })).code.toString();
    expect(lean).not.toMatch(/data-theme|data-context|data-slot=card/);
    expect(lean).toContain("[data-slot=button]");
    expect(lean.length).toBeLessThan(full.length / 3);
  });
});
