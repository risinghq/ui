// Fails when the visually-hidden class or slot sits on a <table>. A table grows
// to fit its content past width: 1px, so it stays 200px or more wide and still
// takes part in layout and hit testing. Wrap the table in a hidden element.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const SOURCE = /\.(astro|html|jsx|mdx|md|svelte|ts|tsx|vue)$/;
const TABLE = /<table\b[^>]*>/g;
const HIDDEN = /visually-hidden/;

const files = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { cwd: ROOT, encoding: "utf8" },
)
  .split("\n")
  .filter((file) => SOURCE.test(file) && existsSync(join(ROOT, file)));

const found = files.flatMap((file) => {
  const text = readFileSync(join(ROOT, file), "utf8");
  return [...text.matchAll(TABLE)]
    .filter((match) => HIDDEN.test(match[0]))
    .map((match) => {
      const line = text.slice(0, match.index).split("\n").length;
      return `${file}:${line}`;
    });
});

if (found.length > 0) {
  console.error(
    `visually-hidden on a <table>; wrap the table in a hidden element instead:\n${found.join("\n")}`,
  );
  process.exit(1);
}
