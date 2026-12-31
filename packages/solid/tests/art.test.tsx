import { renderToString } from "@solidjs/web";
import { expect, test } from "vitest";

import { FeatureTile, IconWall, Pipeline, Vignette } from "../src/art.tsx";
import { LogoRow } from "../src/blocks.tsx";
import { Code } from "../src/code.tsx";
import { Icon, type IconNode } from "../src/icon.tsx";

const dot: IconNode = [["circle", { cx: 12, cy: 12, r: 2 }]];

test("icon data draws in every part that takes it", () => {
  const html = renderToString(() => (
    <>
      <Pipeline steps={[{ label: "Plan", icon: dot }]} />
      <IconWall label="Tiles" rows={[[dot, "PDF"]]} />
      <LogoRow logos={[{ name: "Northpier", icon: dot }]} />
    </>
  ));
  expect(html.match(/<circle/g)).toHaveLength(3);
  expect(html).toContain("PDF");
});

test("a children prop, as Astro passes one, leaves the icon drawn", () => {
  const props = { icon: dot, children: undefined };
  expect(renderToString(() => <Icon {...props} />)).toContain("<circle");
});

test("a vignette is one named image whose parts take no focus", () => {
  const html = renderToString(() => (
    <Vignette label="A chart" width={400} height={200}>
      <button type="button">Inside</button>
    </Vignette>
  ));
  const root = html.match(/<div[^>]*data-slot="vignette"[^>]*>/)?.[0];
  expect(root).toContain('role="img"');
  expect(root).toContain('aria-label="A chart"');
  expect(html).toMatch(/ inert[^>]*>.*<button/);
});

test("a tile reads in the order it shows, and links once", () => {
  const html = renderToString(() => (
    <FeatureTile
      title="Files."
      text="Read any."
      href="/a/"
      more="See"
      art="below"
    >
      <b>Picture</b>
    </FeatureTile>
  ));
  expect(html.indexOf("Files.")).toBeLessThan(html.indexOf("Picture"));
  expect(html.match(/href="\/a\/"/g)).toHaveLength(1);
});

test("code keeps its text and marks its lines", () => {
  const code = "const a = 1;\nreturn a;";
  const html = renderToString(() => (
    <Code lang="ts" code={code} marks={{ 2: "add" }} />
  ));
  expect(html.replaceAll(/<[^>]+>/g, "")).toContain("const a = 1;");
  expect(html.match(/data-mark="add"/g)).toHaveLength(1);
});
