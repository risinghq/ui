import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { expect, it } from "vitest";

import { main } from "../src/commands.ts";

async function staleIn(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "ui-stale-"));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }

  const lines: string[] = [];
  const code = await main(["stale", "--root", root], (line) =>
    lines.push(line),
  );
  return { code, lines };
}

it("names each import, slot, class and token the kit no longer has", async () => {
  const { code, lines } = await staleIn({
    "src/App.tsx": [
      'import { Popover } from "@risinghq/ui/solid/overlay";',
      '<select data-slot="native-select" class="field" />',
      '<p class="visually-hidden">Hidden</p>',
      '<p class="ui-gone">Gone</p>',
    ].join("\n"),
    "src/Page.svelte":
      "<p>Text</p>\n<style>\n  p { width: var(--available-width); }\n</style>",
  });

  expect(code).toBe(1);
  expect(lines).toEqual([
    "src/App.tsx:1 @risinghq/ui/solid/overlay is not in the kit",
    'src/App.tsx:2 data-slot "native-select" is not in the kit',
    "src/App.tsx:3 class visually-hidden has no rule of its own here; the kit calls it ui-visually-hidden",
    "src/App.tsx:4 class ui-gone is not in the kit",
    "src/Page.svelte:3 --available-width is not set by the kit or the project",
    "FAIL 5 stale names",
  ]);
});

it("names a rule that aims at a class the kit has renamed", async () => {
  const { lines } = await staleIn({
    "src/App.tsx": `<main data-context="site" class={{ prose: true }} />`,
    "src/app.css": ".site > main { margin: 0; }\n.prose { margin: 0; }",
    "src/Note.module.css":
      ".lead { margin: 0; }\n:global(.lead) { margin: 0; }",
  });

  expect(lines).toEqual([
    "src/Note.module.css:2 rule .lead matches nothing here; the kit calls it ui-lead",
    "src/app.css:1 rule .site matches nothing here; the kit calls it ui-site",
    "FAIL 2 stale names",
  ]);
});

it("names a class the project only adds to", async () => {
  const { lines } = await staleIn({
    "src/App.tsx": [
      `<main class="page">`,
      `<section class="section" />`,
      `<p class="lead" />`,
      `</main>`,
    ].join("\n"),
    "src/app.css": [
      ".shell .page { margin: 0; }",
      ":where(.section, .block) > p { margin: 0; }",
      ".intro,",
      ".lead {",
      "  margin: 0;",
      "}",
    ].join("\n"),
  });

  expect(lines).toEqual([
    "src/App.tsx:1 class page has no rule of its own here; the kit calls it ui-page",
    "src/App.tsx:2 class section has no rule of its own here; the kit calls it ui-section",
    "FAIL 2 stale names",
  ]);
});

it("accepts the kit's names and the project's own", async () => {
  const { code, lines } = await staleIn({
    "src/App.tsx": [
      'import { Popover } from "@risinghq/ui/solid/popover";',
      'import "@risinghq/ui/theme/popover.css";',
      '<select data-slot="select" style={{ "--columns": 3 }} />',
      '<p class="ui-visually-hidden">Hidden</p>',
      '<p class="site">A class with a rule of its own</p>',
      "// The old kit set var(--gone).",
      "const none = 0; // so did var(--gone-too)",
    ].join("\n"),
    "src/Day.svelte": [
      "<span style:--day={day}>{day}</span>",
      "<style>span { grid-row: var(--day); }</style>",
    ].join("\n"),
    "src/app.css": [
      "/* The old kit called it .ui-gone. */",
      '.site [data-slot="popover-content"] { color: var(--fg); }',
      ".site { columns: var(--columns); gap: var(--unset, 1rem); }",
    ].join("\n"),
  });

  expect(lines).toEqual(["PASS"]);
  expect(code).toBe(0);
});
