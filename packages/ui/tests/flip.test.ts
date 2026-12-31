import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

/** An entry as one script that puts its exports on window[name]. */
async function bundle(entry: string, name: string): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL(entry, import.meta.url)),
        formats: ["iife"],
        name,
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

const PAGE = `
  <ul id="list" style="position: relative; --duration-slow: 400ms; --ease-out: linear; --stagger: 50ms">
    <li id="a">a</li><li id="b">b</li><li id="c">c</li>
  </ul>
  <span id="burst" data-slot="burst">+</span>`;

let scripts: string[];
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let page: Page;

beforeAll(async () => {
  scripts = await Promise.all([
    bundle("../src/flip.ts", "flip"),
    bundle("../src/feedback.ts", "feedback"),
  ]);
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

beforeEach(async () => {
  page = await browser.newPage();
  await page.setContent(PAGE);
  await Promise.all(scripts.map((content) => page.addScriptTag({ content })));
});

/** Runs `change` on the watched list, then reports it once the observer ran. */
function afterChange(motion: "on" | "off", change: string) {
  return page.evaluate(
    async ({ motion: mode, change: script }) => {
      if (mode === "off") document.documentElement.dataset.motion = "off";
      const list = document.getElementById("list")!;
      (window as any).flip.listMotion(list);
      new Function("list", script)(list);
      await Promise.resolve();
      return [...list.children].map((child) => ({
        id: child.id,
        ghost: (child as HTMLElement).inert,
        position: (child as HTMLElement).style.position,
        animations: child.getAnimations().map((a) => ({
          id: a.id,
          delay: (a.effect as KeyframeEffect).getTiming().delay,
        })),
      }));
    },
    { motion, change },
  );
}

it("keeps a removed child in place, inert, until its exit ends", async () => {
  const children = await afterChange("on", "list.children[1].remove()");
  expect(children.map((c) => c.id)).toEqual(["a", "c", "b"]);
  expect(children[2]).toMatchObject({ ghost: true, position: "absolute" });
  await page.waitForFunction(
    () => document.getElementById("list")!.children.length === 2,
  );
});

it("slides a moved child from its old place", async () => {
  const children = await afterChange(
    "on",
    "list.insertBefore(list.children[2], list.children[0])",
  );
  expect(children.map((c) => c.id)).toEqual(["c", "a", "b"]);
  for (const child of children)
    expect(child.animations).toEqual([{ id: "rising-flip", delay: 0 }]);
});

it("staggers children that enter together", async () => {
  const children = await afterChange(
    "on",
    "for (const id of ['d', 'e']) { const li = document.createElement('li'); li.id = id; list.append(li) }",
  );
  expect(children.slice(3).map((c) => c.animations[0]!.delay)).toEqual([0, 50]);
});

it("adds a second move to a slide, so the child does not jump", async () => {
  const shown = await page.evaluate(async () => {
    const list = document.getElementById("list")!;
    const c = document.getElementById("c")!;
    const topOf = () => c.getBoundingClientRect().top;
    (window as any).flip.listMotion(list);

    list.prepend(c);
    await Promise.resolve();
    for (const slide of c.getAnimations()) slide.currentTime = 100;
    const before = topOf();
    list.append(c);
    await Promise.resolve();
    return { before, after: topOf(), slides: c.getAnimations().length };
  });
  expect(shown.slides).toBe(2);
  expect(shown.after).toBeCloseTo(shown.before, 0);
});

it("holds a new child back until a sliding one has left its place", async () => {
  const delay = await page.evaluate(async () => {
    const list = document.getElementById("list")!;
    list.style.setProperty("--stagger", "0ms");
    (window as any).flip.listMotion(list, { waitForRoom: true });

    const first = document.createElement("li");
    first.textContent = "new";
    list.prepend(first);
    await Promise.resolve();
    return first.getAnimations()[0]!.effect!.getTiming().delay!;
  });
  // The first row moves one row down in 400 ms, and may still cover 30%.
  expect(delay).toBeGreaterThanOrEqual(270);
  expect(delay).toBeLessThanOrEqual(300);
});

it("changes the list at once with motion off", async () => {
  const children = await afterChange(
    "off",
    "list.children[1].remove(); list.append(document.createElement('li'))",
  );
  expect(children).toHaveLength(3);
  expect(children.every((c) => !c.ghost && c.animations.length === 0)).toBe(
    true,
  );
});

it("bursts and shakes only with motion on", async () => {
  const run = (motion: "on" | "off") =>
    page.evaluate((mode) => {
      document.documentElement.dataset.motion = mode;
      const el = document.getElementById("burst")!;
      (window as any).feedback.burst(el, { count: 6 });
      (window as any).feedback.shake(el);
      return {
        particles: el.querySelectorAll("[data-slot='burst-particle']").length,
        shaking: el.hasAttribute("data-shake"),
      };
    }, motion);
  expect(await run("on")).toEqual({ particles: 6, shaking: true });
  expect(await run("off")).toEqual({ particles: 0, shaking: false });
});
