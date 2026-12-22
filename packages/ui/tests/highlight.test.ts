import { expect, test } from "vitest";

import { glyphField } from "../src/glyph-field.ts";
import { highlight, type CodeLang } from "../src/highlight.ts";

const text = (code: string, lang: CodeLang) =>
  highlight(code, lang)
    .map((line) => line.map((token) => token.text).join(""))
    .join("\n");

const kindOf = (code: string, lang: CodeLang, part: string) =>
  highlight(code, lang)
    .flat()
    .find((token) => token.text === part)?.kind;

const SAMPLES: Record<CodeLang, string> = {
  ts: 'const page = await kiln.scrape("a // b"); /* one\ntwo */\n\nlet n = 4;',
  python: 'from kiln import Kiln\n# key\napp = Kiln(api_key="k # 1")',
  bash: "curl -X POST 'https://a.dev/#top' \\\n  --header \"k: $KEY\" # send",
  json: '{\n  "url": "a:b",\n  "ok": true,\n  "n": -1.5\n}',
  html: '<!-- a -->\n<a class="b">for if</a>',
  text: "const plain\n",
};

test.each(Object.entries(SAMPLES))("%s keeps every character", (lang, code) => {
  expect(text(code, lang as CodeLang)).toBe(code);
});

test("a comment mark inside a string stays a string", () => {
  expect(kindOf(SAMPLES.ts, "ts", '"a // b"')).toBe("string");
  expect(kindOf(SAMPLES.python, "python", '"k # 1"')).toBe("string");
  expect(kindOf(SAMPLES.bash, "bash", "'https://a.dev/#top'")).toBe("string");
});

test("a block comment keeps its colour on each line", () => {
  expect(kindOf(SAMPLES.ts, "ts", "/* one")).toBe("comment");
  expect(kindOf(SAMPLES.ts, "ts", "two */")).toBe("comment");
});

test("a json key differs from a json string", () => {
  expect(kindOf(SAMPLES.json, "json", '"url"')).toBe("property");
  expect(kindOf(SAMPLES.json, "json", '"a:b"')).toBe("string");
});

test("html text is not coloured", () => {
  expect(kindOf(SAMPLES.html, "html", ">for if</")).toBeUndefined();
  expect(kindOf(SAMPLES.html, "html", "a")).toBe("keyword");
});

test("a glyph field is the same for the same seed and fits its grid", () => {
  const field = glyphField({ cols: 60, rows: 12, seed: 3 });
  expect(field).toBe(glyphField({ cols: 60, rows: 12, seed: 3 }));
  expect(field).not.toBe(glyphField({ cols: 60, rows: 12, seed: 4 }));
  const lines = field.split("\n");
  expect(lines).toHaveLength(12);
  expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(60);
  expect(field.trim().length).toBeGreaterThan(60);
});
