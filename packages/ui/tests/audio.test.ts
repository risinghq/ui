import { fileURLToPath } from "node:url";

import { chromium, type Page, type Route } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { clock, cueAt } from "../src/audio.ts";

const ENTRY = fileURLToPath(new URL("../src/audio.ts", import.meta.url));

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

/** A silent 8 kHz, 8-bit mono WAV, `seconds` long. */
function silence(seconds: number): Buffer {
  const rate = 8000;
  const data = rate * seconds;
  const wav = Buffer.alloc(44 + data, 0x80);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + data, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(data, 40);
  return wav;
}

/** A 206 for the bytes `range` asks for, or the whole file. */
function ranged(
  file: Buffer,
  range: string | undefined,
): Parameters<Route["fulfill"]>[0] {
  const [, from, to] = /bytes=(\d+)-(\d*)/.exec(range ?? "") ?? [];
  if (from === undefined)
    return {
      contentType: "audio/wav",
      headers: { "accept-ranges": "bytes" },
      body: file,
    };
  const end = to ? Number(to) : file.length - 1;
  return {
    status: 206,
    contentType: "audio/wav",
    headers: {
      "accept-ranges": "bytes",
      "content-range": `bytes ${from}-${end}/${file.length}`,
    },
    body: file.subarray(Number(from), end + 1),
  };
}

// The page says 9:59 so the test sees the file's own 0:30 replace it.
const PAGE = `
  <div data-slot="audio">
    <audio preload="metadata" src="/talk.wav"></audio>
    <button data-slot="audio-play" aria-pressed="false">Play</button>
    <span data-slot="audio-time">0:00</span>
    <input type="range" data-slot="audio-seek" min="0" max="599" step="1" value="0" aria-label="Seek">
    <span data-slot="audio-length">9:59</span>
    <button data-slot="audio-rate">1×</button>
    <ol data-cues>
      <li><button data-at="0">Start</button></li>
      <li><button data-at="16">Middle</button></li>
    </ol>
  </div>
  <script>kit.player(document.querySelector('[data-slot="audio"]'));</script>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle();
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

async function open(): Promise<Page> {
  const page = await browser.newPage();
  const wav = silence(30);
  // Chromium seeks only in a file served by byte range, as a real host does.
  await page.route("http://kit.test/**", (route) =>
    route.request().url().endsWith(".wav")
      ? route.fulfill(ranged(wav, route.request().headers().range))
      : route.fulfill({
          contentType: "text/html; charset=utf-8",
          body: `<script>${script}</script>${PAGE}`,
        }),
  );
  await page.goto("http://kit.test/");
  return page;
}

const now = (page: Page) =>
  page.evaluate(() => document.querySelector("audio")!.currentTime);
const current = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[data-at]")].map((b) =>
      b.getAttribute("aria-current"),
    ),
  );

describe("audio", () => {
  it("takes the file's length, and a cue plays from its time", async () => {
    const page = await open();
    const length = page.locator('[data-slot="audio-length"]');
    await expect.poll(() => length.textContent()).toBe("0:30");
    expect(
      await page.locator('[data-slot="audio-seek"]').getAttribute("max"),
    ).toBe("30");

    await page.getByRole("button", { name: "Middle" }).click();
    await expect.poll(() => now(page)).toBeGreaterThanOrEqual(16);
    await expect.poll(() => current(page)).toEqual([null, "true"]);
    const play = page.locator('[data-slot="audio-play"]');
    expect(await play.getAttribute("aria-pressed")).toBe("true");

    await play.click();
    await expect.poll(() => play.getAttribute("aria-pressed")).toBe("false");
    const held = await now(page);
    await page.waitForTimeout(300);
    expect(await now(page)).toBe(held);
    await page.close();
  });

  it("seeks from the keyboard and steps the speed", async () => {
    const page = await open();
    await expect
      .poll(() => page.locator('[data-slot="audio-length"]').textContent())
      .toBe("0:30");
    const seek = page.locator('[data-slot="audio-seek"]');
    await seek.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => now(page)).toBe(1);
    await page.keyboard.press("PageUp");
    await expect.poll(() => now(page)).toBe(4);
    expect(await seek.getAttribute("aria-valuetext")).toBe("0:04 of 0:30");
    expect(await page.locator('[data-slot="audio-time"]').textContent()).toBe(
      "0:04",
    );

    const rate = page.locator('[data-slot="audio-rate"]');
    await rate.click();
    await rate.click();
    expect(await rate.textContent()).toBe("1.5×");
    expect(
      await page.evaluate(() => document.querySelector("audio")!.playbackRate),
    ).toBe(1.5);
    await page.close();
  });
});

describe("clock and cueAt", () => {
  it("prints minutes, and hours from an hour", () => {
    expect(clock(5)).toBe("0:05");
    expect(clock(65.9)).toBe("1:05");
    expect(clock(3723)).toBe("1:02:03");
  });

  it("finds the last cue that has started", () => {
    expect(cueAt([0.6, 16, 41], 0)).toBe(-1);
    expect(cueAt([0.6, 16, 41], 16)).toBe(1);
    expect(cueAt([0.6, 16, 41], 90)).toBe(2);
  });
});
