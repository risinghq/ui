import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

import { build, type AstroInlineConfig } from "astro";
import { afterAll, describe, expect, it } from "vitest";

import { ui } from "../src/astro.ts";
import { ui as vitePlugin } from "../src/vite.ts";

// Astro renames files from a folder in the working directory to the site when
// the site is outside it. That fails when /tmp is another filesystem.
mkdirSync(".astro", { recursive: true });
const sites = mkdtempSync(resolve(".astro/tests-"));
afterAll(() => rmSync(sites, { recursive: true }));

const SHEET = `
  [data-theme="console"] { --hue: 270; }
  [data-theme="stage"] { --hue: 60; }
  .card { color: oklch(0.5 0.1 var(--hue)); }
  .ghost { color: red; }
  .late { color: blue; }
`;

const PRUNED = ".card{color:oklch(50% .1 270)}.late{color:#00f}";

/** An Astro site: one page whose script, and nothing else, names `late`. */
function site(): string {
  const root = mkdtempSync(join(sites, "site-"));
  const files = {
    "src/app.css": SHEET,
    "src/pages/index.astro": `---
import "../app.css";
---
<html><head><style is:inline>.own { top: 0 }</style></head>
<body><main class="card">ghost</main>
<script>document.body.className = "late";</script></body></html>`,
    "public/own.css": ".own { top: 0 }",
  };
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}

function built(root: string, config: AstroInlineConfig) {
  return build({
    root,
    configFile: false,
    logLevel: "silent",
    cacheDir: join(root, ".cache"),
    ...config,
  });
}

describe("ui astro integration", () => {
  it("keeps the rules only a client script names", async () => {
    const root = site();
    await built(root, {
      integrations: [ui({ theme: "console" })],
      build: { inlineStylesheets: "never" },
    });
    const assets = join(root, "dist/_astro");
    const sheet = readdirSync(assets).find((name) => name.endsWith(".css"))!;
    expect(readFileSync(join(assets, sheet), "utf8")).toBe(PRUNED);
  });

  it("names a sheet after the rules it keeps", async () => {
    const sheet = async (word: string) => {
      const root = site();
      const page = join(root, "src/pages/index.astro");
      const source = readFileSync(page, "utf8");
      writeFileSync(page, source.replace("ghost", `<p class="${word}"></p>`));
      await built(root, {
        integrations: [ui({ theme: "console" })],
        build: { inlineStylesheets: "never" },
      });
      const html = readFileSync(join(root, "dist/index.html"), "utf8");
      const sheets = readdirSync(join(root, "dist/_astro"));
      expect(sheets).toHaveLength(1);
      expect(html).toContain(`href="/_astro/${sheets[0]}"`);
      return sheets[0];
    };
    const late = await sheet("late");
    expect(await sheet("card")).toBe(late);
    expect(await sheet("ghost")).not.toBe(late);
  });

  it("links the renamed sheet from a page rendered on demand", async () => {
    const root = site();
    const page = join(root, "src/pages/index.astro");
    const source = readFileSync(page, "utf8");
    writeFileSync(
      page,
      source.replace("---\n", "---\nexport const prerender = false;\n"),
    );
    writeFileSync(
      join(root, "src/server.ts"),
      `import { createApp } from "astro/app/entrypoint";\nexport const app = createApp();`,
    );
    await built(root, {
      integrations: [ui({ theme: "console" })],
      build: { inlineStylesheets: "never" },
      adapter: {
        name: "test",
        hooks: {
          "astro:config:done": ({ setAdapter }) =>
            setAdapter({
              name: "test",
              entrypointResolution: "auto",
              serverEntrypoint: join(root, "src/server.ts"),
              supportedAstroFeatures: { serverOutput: "stable" },
            }),
        },
      },
    });
    const server = join(root, "dist/server");
    const code = readdirSync(server, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".mjs"))
      .map((file) => readFileSync(join(server, file), "utf8"))
      .join("\n");
    const named = new Set(code.match(/[\w.-]+-[\da-f]{8}\.css/g));
    expect(named.size).toBe(1);
    expect(readdirSync(join(root, "dist/client/_astro"))).toContain(
      [...named][0],
    );
  });

  it("prunes a sheet Astro inlines and leaves the site's own styles", async () => {
    const root = site();
    await built(root, {
      integrations: [ui({ theme: "console" })],
      build: { inlineStylesheets: "always" },
    });
    const html = readFileSync(join(root, "dist/index.html"), "utf8");
    expect(html).toContain(`<style>${PRUNED}</style>`);
    expect(html).toContain("<style>.own { top: 0 }</style>");
    expect(readFileSync(join(root, "dist/own.css"), "utf8")).toBe(
      ".own { top: 0 }",
    );
  });

  it("leaves an inline style alone when the policy lists its hash", async () => {
    const root = site();
    await built(root, {
      integrations: [ui({ theme: "console" })],
      build: { inlineStylesheets: "always" },
      security: { csp: true },
    });
    const html = readFileSync(join(root, "dist/index.html"), "utf8");
    expect(html).toContain(".ghost{color:red}");
  });

  it("restores the saved colour scheme before the page paints", async () => {
    const root = site();
    const sheet = join(root, "src/app.css");
    writeFileSync(sheet, SHEET + `[data-scheme="dark"] { color: black; }`);
    await built(root, {
      integrations: [ui({ theme: "console", prefs: true })],
      build: { inlineStylesheets: "always" },
    });
    const html = readFileSync(join(root, "dist/index.html"), "utf8");
    const script = html.indexOf("localStorage");
    expect(script).toBeGreaterThan(-1);
    expect(script).toBeLessThan(html.indexOf("<main"));
    expect(html).toContain("[data-scheme=dark]");
  });

  it("refuses the Vite plugin, which prunes before the client build", async () => {
    await expect(
      built(site(), { vite: { plugins: [vitePlugin({ theme: "console" })] } }),
    ).rejects.toThrow("@risinghq/ui/astro");
  });
});
