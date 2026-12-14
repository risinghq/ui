import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ENTRY = fileURLToPath(new URL("../src/video.ts", import.meta.url));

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

// Playwright's Chromium has no H.264, so the media element's play and pause
// only flip its state and fire the events a real clip fires.
const FAKE_MEDIA = `
  let state = new WeakMap();
  Object.defineProperty(HTMLMediaElement.prototype, "paused", {
    get() { return state.get(this) ?? true; },
  });
  HTMLMediaElement.prototype.play = function () {
    state.set(this, false);
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {
    state.set(this, true);
    this.dispatchEvent(new Event("pause"));
  };
`;

const PAGE = `
  <div data-slot="video" style="height:200px">
    <video muted loop playsinline preload="none"></video>
    <button data-slot="video-toggle" aria-pressed="false">Pause</button>
  </div>
  <div style="height:3000px"></div>
  <div data-slot="video-embed" data-src="/player?id=1" data-title="Tour">
    <button data-slot="video-embed-play">Play Tour</button>
  </div>
  <script>
    kit.video(document.querySelector('[data-slot="video"]'));
    kit.embed(document.querySelector('[data-slot="video-embed"]'));
  </script>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

async function open(reducedMotion: "reduce" | "no-preference"): Promise<Page> {
  const page = await browser.newPage({ reducedMotion });
  await page.addInitScript(FAKE_MEDIA);
  // A real origin, so the embed resolves its relative data-src.
  await page.route("http://kit.test/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: route.request().url().endsWith("/")
        ? `<script>${script}</script>${PAGE}`
        : "",
    }),
  );
  await page.goto("http://kit.test/");
  return page;
}

const playing = (page: Page) =>
  page.evaluate(() =>
    document.querySelector('[data-slot="video"]')!.hasAttribute("data-playing"),
  );

describe("video", () => {
  it("plays on screen, pauses off screen, and obeys its toggle", async () => {
    const page = await open("no-preference");
    await expect.poll(() => playing(page)).toBe(true);

    await page.evaluate(() => window.scrollTo(0, 2000));
    await expect.poll(() => playing(page)).toBe(false);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => playing(page)).toBe(true);

    const toggle = page.locator('[data-slot="video-toggle"]');
    await toggle.click();
    await expect.poll(() => playing(page)).toBe(false);
    expect(await toggle.getAttribute("aria-pressed")).toBe("true");
    await page.close();
  });

  it("holds under reduced motion until the reader presses play", async () => {
    const page = await open("reduce");
    const toggle = page.locator('[data-slot="video-toggle"]');
    await expect.poll(() => toggle.getAttribute("aria-pressed")).toBe("true");
    expect(await playing(page)).toBe(false);

    await toggle.click();
    await expect.poll(() => playing(page)).toBe(true);
    await page.close();
  });

  it("adds the player only when the reader asks for it", async () => {
    const page = await open("no-preference");
    expect(await page.locator("iframe").count()).toBe(0);

    await page.locator('[data-slot="video-embed-play"]').click();
    const frame = page.locator('[data-slot="video-embed"] iframe');
    expect(await frame.getAttribute("title")).toBe("Tour");
    expect(new URL((await frame.getAttribute("src")) ?? "").search).toBe(
      "?id=1&autoplay=1",
    );
    await page.close();
  });
});
