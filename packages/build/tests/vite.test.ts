import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { SourceMap, type SourceMapping } from "node:module";
import { tmpdir } from "node:os";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { build, createLogger, createServer, type Rolldown } from "vite";
import { describe, expect, it } from "vitest";

import { ui, type UiPluginOptions } from "../src/vite.ts";

const theme = fileURLToPath(new URL("../../theme/src/", import.meta.url));
const toaster = fileURLToPath(
  new URL("../../ui/src/toast.ts", import.meta.url),
);

const SHEET = `
  [data-theme="console"] { --hue: 270; }
  [data-theme="stage"] { --hue: 60; }
  :root { --unused: 1px; }
  .card { color: oklch(0.5 0.1 var(--hue)); }
  .ghost { color: red; }
  .late { color: blue; }
`;

/** A Vite app: one page, one script that imports app.css. */
function app(css: string, script = ""): string {
  const root = mkdtempSync(join(tmpdir(), "ui-vite-"));
  writeFileSync(
    join(root, "index.html"),
    `<main class="card"></main><script type="module" src="/main.ts"></script>`,
  );
  writeFileSync(join(root, "main.ts"), `import "./app.css";\n${script}`);
  writeFileSync(join(root, "app.css"), css);
  return root;
}

async function builtCss(
  root: string,
  options: UiPluginOptions,
  warnings: string[] = [],
  cssCodeSplit = true,
) {
  const logger = createLogger("silent");
  logger.warn = (message) => warnings.push(message);
  const out = (await build({
    root,
    configFile: false,
    customLogger: logger,
    logLevel: "silent",
    plugins: [ui(options)],
    build: { write: false, cssCodeSplit },
  })) as Rolldown.RolldownOutput;
  return out.output
    .filter((file) => file.fileName.endsWith(".css"))
    .map((file) => (file as Rolldown.OutputAsset).source.toString())
    .join("");
}

describe("ui vite plugin", () => {
  it("puts the saved colour scheme in the page before it paints", async () => {
    const page = async (options: Parameters<typeof ui>[0]) => {
      const out = (await build({
        root: app(SHEET + `[data-scheme="dark"] { --unused: 2px; }`),
        configFile: false,
        logLevel: "silent",
        plugins: [ui(options)],
        build: { write: false },
      })) as Rolldown.RolldownOutput;
      const html = out.output.find((file) => file.fileName === "index.html");
      return (html as Rolldown.OutputAsset).source.toString();
    };
    const html = await page({ theme: "console", prefs: true });
    expect(html.indexOf("localStorage")).toBeGreaterThan(-1);
    expect(html.indexOf("localStorage")).toBeLessThan(html.indexOf("main"));
    expect(await page({ theme: "console" })).not.toContain("localStorage");
  });

  it("lands a page's intro at once on a repeat visit when asked", async () => {
    const sheet = SHEET + `[data-intro-seen] .card { transition: none; }`;
    const page = async (options: UiPluginOptions) => {
      const out = (await build({
        root: app(sheet),
        configFile: false,
        logLevel: "silent",
        plugins: [ui(options)],
        build: { write: false },
      })) as Rolldown.RolldownOutput;
      const file = (name: string) =>
        (
          out.output.find((f) =>
            f.fileName.endsWith(name),
          ) as Rolldown.OutputAsset
        ).source.toString();
      return { html: file(".html"), css: file(".css") };
    };
    const { html, css } = await page({ theme: "console", intro: true });
    expect(html.indexOf("sessionStorage")).toBeGreaterThan(-1);
    expect(html.indexOf("sessionStorage")).toBeLessThan(html.indexOf("main"));
    expect(css).toContain("[data-intro-seen]");
    const plain = await page({ theme: "console" });
    expect(plain.html).not.toContain("sessionStorage");
    expect(plain.css).not.toContain("[data-intro-seen]");
  });

  it("fails a build whose theme no sheet defines", async () => {
    await expect(builtCss(app(SHEET), { theme: "ledger" })).rejects.toThrow(
      "brands/ledger.css",
    );
  });

  it("builds the sheet for the pinned theme with only what the app uses", async () => {
    const root = app(SHEET, `document.body.className = "late";`);
    expect(await builtCss(root, { theme: "console" })).toBe(
      ".card{color:oklch(50% .1 270)}.late{color:#00f}",
    );
  });

  it("prunes the one sheet of a build that does not split its CSS", async () => {
    const css = await builtCss(app(SHEET), { theme: "console" }, [], false);
    expect(css).toContain(".card");
    expect(css).not.toContain(".ghost");
  });

  it("drops the rules only a tree-shaken export names", async () => {
    const root = app(SHEET, `import { late } from "./lib.ts";\nlate();`);
    writeFileSync(
      join(root, "lib.ts"),
      `export const late = () => { document.body.className = "late"; };\n` +
        `export const ghost = () => { document.body.className = "ghost"; };\n`,
    );
    expect(await builtCss(root, { theme: "console" })).toBe(
      ".card{color:oklch(50% .1 270)}.late{color:#00f}",
    );
  });

  it("keeps the rules of the toaster alone where only the toaster is used", async () => {
    const slots = `
      [data-slot="toast"] { color: red }
      [data-slot="toast-close"] { color: red }
      [data-slot="button"] { color: red }
      [data-slot="progress"] { color: red }
    `;
    const root = app(
      slots,
      `import { toast } from "${toaster}";\ntoast("button", { description: "progress" });`,
    );

    expect(await builtCss(root, {})).toBe(
      "[data-slot=toast],[data-slot=toast-close]{color:red}",
    );
  });

  it("keeps the rules that markup outside the bundle names", async () => {
    const root = app(SHEET);
    writeFileSync(join(root, "page.tsx"), `<p class="late" />`);
    expect(await builtCss(root, { theme: "console", content: ["*.tsx"] })).toBe(
      ".card{color:oklch(50% .1 270)}.late{color:#00f}",
    );
  });

  it("drops the rules only a page's copy or links name", async () => {
    const root = app(SHEET);
    writeFileSync(
      join(root, "index.html"),
      `<!-- late --><main class="card" title="late">ghost <a href="/ghost">late</a></main>` +
        `<script type="module" src="/main.ts"></script>`,
    );
    expect(await builtCss(root, { theme: "console" })).toBe(
      ".card{color:oklch(50% .1 270)}",
    );
  });

  it("keeps a token a script sets as a var()", async () => {
    const root = app(SHEET, `document.body.style.setProperty("--hue", "10");`);
    expect(await builtCss(root, { theme: "console" })).toBe(
      ":root{--hue:270}.card{color:oklch(.5 .1 var(--hue))}",
    );
  });

  it("keeps the colour of every chart series", async () => {
    const slots = [1, 2, 3, 4, 5, 6];
    const chart = fileURLToPath(
      new URL("../../ui/src/chart.ts", import.meta.url),
    );
    const root = app(
      `:root { ${slots.map((n) => `--chart-${n}: red;`).join(" ")} }`,
      `import { lineChart } from ${JSON.stringify(chart)};\nconsole.log(lineChart);`,
    );
    const css = await builtCss(root, {});
    expect(slots.filter((n) => css.includes(`--chart-${n}:`))).toEqual(slots);
  });

  it("names a sheet after the rules it keeps", async () => {
    const name = async (script: string) => {
      const out = (await build({
        root: app(SHEET, script),
        configFile: false,
        logLevel: "silent",
        plugins: [ui({ theme: "console" })],
        build: { write: false },
      })) as Rolldown.RolldownOutput;
      return out.output.find((file) => file.fileName.endsWith(".css"))
        ?.fileName;
    };
    const card = await name("");
    expect(await name(`document.title = "other";`)).toBe(card);
    expect(await name(`document.body.className = "late";`)).not.toBe(card);
  });

  it("keeps every rule in dev and still resolves the theme", async () => {
    const root = app(SHEET);
    const server = await createServer({
      root,
      configFile: false,
      logLevel: "silent",
      plugins: [ui({ theme: "stage" })],
      server: { middlewareMode: true, ws: false },
    });
    try {
      const module = await server.transformRequest("/app.css");
      const code = module?.code ?? "";
      expect(code).toContain("--hue: 60");
      expect(code).toContain(".ghost");
      expect(code).not.toContain("data-theme");
      expect(code).not.toContain("--hue: 270");
    } finally {
      await server.close();
    }
  });

  it("leads each rule in dev back to the line that wrote it", async () => {
    const root = app(`@import "./parts.css";\n${SHEET}`);
    writeFileSync(
      join(root, "parts.css"),
      `:root {\n  --edge: color-mix(\n    in oklch,\n    var(--hue),\n    blue\n  );\n}\n[data-theme="stage"] .part { color: red; }\n`,
    );
    const server = await createServer({
      root,
      configFile: false,
      logLevel: "silent",
      css: { devSourcemap: true },
      plugins: [ui({ theme: "stage" })],
      server: { middlewareMode: true, ws: false },
    });
    try {
      const module = await server.transformRequest("/app.css");
      const text = /__vite__css = (".*")/.exec(module?.code ?? "")![1]!;
      const [css, inlined] = (JSON.parse(text) as string).split(
        /\/\*# sourceMappingURL=data:application\/json;base64,/,
      );
      const map = new SourceMap(
        JSON.parse(Buffer.from(inlined!, "base64").toString()),
      );
      const written = (selector: string) => {
        const line = css!
          .split("\n")
          .findIndex((each) => each.includes(`${selector} {`));
        const entry = map.findEntry(line, 0) as SourceMapping;
        // `findEntry` answers with an earlier line when this one has none.
        if (entry.generatedLine !== line) return "nothing";
        const source = readFileSync(entry.originalSource, "utf8");
        return `${basename(entry.originalSource)}: ${source.split("\n")[entry.originalLine]!.trim()}`;
      };

      expect(written(".part")).toBe(
        `parts.css: [data-theme="stage"] .part { color: red; }`,
      );
      expect(written(".card")).toBe(
        "app.css: .card { color: oklch(0.5 0.1 var(--hue)); }",
      );
      expect(written(".late")).toBe("app.css: .late { color: blue; }");
    } finally {
      await server.close();
    }
  });

  it("serves a sheet imported with ?inline in dev, with every rule", async () => {
    const root = app(SHEET);
    const server = await createServer({
      root,
      configFile: false,
      logLevel: "silent",
      plugins: [ui({ theme: "stage" })],
      server: { middlewareMode: true, ws: false },
    });
    try {
      const module = await server.transformRequest("/app.css?inline");
      expect(module?.code).toContain(".ghost");
    } finally {
      await server.close();
    }
  });

  it("folds the kit's own themes away", async () => {
    const root = app("");
    const kit = (file: string) => relative(root, join(theme, file));
    writeFileSync(
      join(root, "app.css"),
      `@import "${kit("tokens.css")}";\n@import "${kit("themes.css")}";\n` +
        `.card { background: var(--surface); }`,
    );
    const css = await builtCss(root, { theme: "console" });
    expect(css).not.toContain("data-theme");
    expect(css).toBe(
      "@layer theme,ui-sdk;@layer rising-tokens{:root{--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light dark}@media (prefers-color-scheme:dark){:root{--lightningcss-light: ;--lightningcss-dark:initial}}:root{--neutral-1:var(--lightningcss-light,oklch(99.5% .0009 255))var(--lightningcss-dark,oklch(16.5% .0036 255));--surface:var(--lightningcss-light,#fff)var(--lightningcss-dark,var(--neutral-1))}}@layer rising-brand,base,rising-base,rising-sdk,rising-layout,rising-components,components,utilities;.card{background:var(--surface)}",
    );
  });

  it.each(["url", "raw", "inline"])(
    "fails a build that imports a sheet with ?%s",
    async (query) => {
      const root = app(
        SHEET,
        `import sheet from "./app.css?${query}";\nconsole.log(sheet);`,
      );
      await expect(builtCss(root, {})).rejects.toThrow(
        `app.css is imported with ?${query}. Import it as a plain module`,
      );
    },
  );

  it("builds a page whose inline style Vite proxies with ?inline-css", async () => {
    const root = app(SHEET);
    writeFileSync(
      join(root, "index.html"),
      `<main class="card" style="color: red"></main><style>.card { margin: 0 }</style>` +
        `<script type="module" src="/main.ts"></script>`,
    );
    expect(await builtCss(root, {})).toBe(
      ".card{color:oklch(.5 .1 var(--hue))}",
    );
  });

  it("warns when a sheet's text falls below AA contrast", async () => {
    const root = app(
      `:root { --surface: #fff; --fg: #999; }
       .card { color: var(--fg); background: var(--surface); }`,
    );
    const warnings: string[] = [];
    await builtCss(root, {}, warnings);
    expect(warnings.join("\n")).toContain(
      "--fg on --surface is 2.85:1 in light, below 4.5:1",
    );
  });

  it("warns when a brand sets kit tokens in rising-tokens", async () => {
    const root = app(
      `@import "${theme}tokens.css";
       @layer rising-tokens { :root { --radius-control: 2px; --brand: 1; } }`,
    );
    const warnings: string[] = [];
    await builtCss(root, { context: "app" }, warnings);
    expect(warnings.join("\n")).toContain(
      "sets --radius-control again on :root in rising-tokens",
    );
  });

  it("ships no license comment in the bundle", async () => {
    const root = app(`/*! Font (OFL-1.1). */
       .card { color: red; }`);
    const css = await builtCss(root, { context: "app" });
    expect(css).not.toContain("/*");
    expect(css).toContain(".card");
  });

  it("does not warn on the kit's own sheets or a brand in rising-brand", async () => {
    const root = app(
      `@import "${theme}index.css";
       @layer rising-brand { :root, [data-context] { --radius-control: 2px; } }`,
    );
    const warnings: string[] = [];
    await builtCss(root, { context: "app" }, warnings);
    expect(warnings.join("\n")).not.toContain("rising-tokens");
  });
});
