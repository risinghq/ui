import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/film.ts", import.meta.url));

/** The entry as one script that puts its exports on window.kit. */
async function bundle(): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: false,
      lib: { entry: ENTRY, formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

const PAGE = `
  <section id="scene" style="height:200px">scene</section>
  <div style="height:3000px"></div>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** Opens the page with a film whose cues log their names. */
async function open(options = "{}", motion: "reduce" | null = null) {
  const page = await browser.newPage();
  await page.emulateMedia({ reducedMotion: motion ?? "no-preference" });
  await page.setContent(`${PAGE}<script>${script}</script>`);
  await page.evaluate(`
    window.log = [];
    const cue = (at, name) => ({ at, run: () => log.push(name) });
    window.scene = document.getElementById("scene");
    window.movie = kit.film(scene, {
      cues: [cue(600, "answer"), cue(0, "reset"), cue(300, "ask")],
      ...${options},
    });
  `);
  return page;
}

const log = (page: Page) => page.evaluate("log.join()");
const state = (page: Page) => page.evaluate("scene.dataset.film");

describe("film", () => {
  it("runs its cues in time order and ends", async () => {
    const page = await open();
    await expect.poll(() => state(page)).toBe("ended");
    expect(await log(page)).toBe("reset,ask,answer");
    await page.close();
  });

  it("holds off screen and resumes where it stopped", async () => {
    const page = await open();
    await expect.poll(() => log(page)).toBe("reset");
    await page.evaluate(() => window.scrollTo(0, 2000));
    await expect.poll(() => state(page)).toBe("paused");
    await page.waitForTimeout(800);
    expect(await log(page)).not.toContain("answer");

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => state(page)).toBe("ended");
    expect(await log(page)).toBe("reset,ask,answer");
    await page.close();
  });

  it("waits for play, pauses on demand and restarts clean", async () => {
    const page = await open("{ autoplay: false }");
    await page.waitForTimeout(400);
    expect(await state(page)).toBe("paused");
    expect(await log(page)).toBe("");

    await page.evaluate("movie.play()");
    await expect.poll(() => log(page)).toBe("reset");
    await page.evaluate("movie.pause()");
    await page.waitForTimeout(800);
    expect(await log(page)).not.toContain("answer");

    await page.evaluate("movie.play()");
    await expect.poll(() => state(page)).toBe("ended");
    await page.evaluate("log.length = 0; movie.restart()");
    await expect.poll(() => state(page)).toBe("ended");
    expect(await log(page)).toBe("reset,ask,answer");
    await page.close();
  });

  it("shows the final frame at once with motion off", async () => {
    const page = await open("{}", "reduce");
    expect(await state(page)).toBe("still");
    expect(await log(page)).toBe("reset,ask,answer");
    await page.close();
  });
});
