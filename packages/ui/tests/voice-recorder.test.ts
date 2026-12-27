import { fileURLToPath } from "node:url";

import { chromium, type Browser, type Page } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { loudness, noteLength } from "../src/voice-recorder.ts";

const PAGE = `
  <span id="root">
    <button data-slot="voice-recorder-cancel" inert>Cancel</button>
    <button data-slot="voice-recorder-end" inert>End</button>
    <button data-slot="voice-recorder-main">
      <i data-slot="voice-recorder-bar"></i>
      <span data-slot="letters"></span>
    </button>
    <span data-slot="voice-recorder-status"></span>
  </span>`;

const MAIN = "[data-slot=voice-recorder-main]";
const END = "[data-slot=voice-recorder-end]";
const CANCEL = "[data-slot=voice-recorder-cancel]";

let script: string;
let browser: Browser;

beforeAll(async () => {
  const entry = new URL("../src/voice-recorder.ts", import.meta.url);
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: { entry: fileURLToPath(entry), formats: ["iife"], name: "kit" },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

/** Starts a recorder that hears a tone. `answer()` lets it have the sound. */
async function start({
  limit = 60,
  isRefused = false,
  canRecord = true,
} = {}): Promise<Page> {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  await page.evaluate(
    (given) => {
      const heard = { sent: [] as unknown[], errors: 0, tracks: [] as any[] };
      let answer = () => {};
      const allowed = new Promise<void>((resolve) => (answer = resolve));
      const { voiceRecorder, VOICE_RECORDER_LABELS } = (window as any).kit;

      async function source() {
        await allowed;
        if (given.isRefused) throw new Error("refused");
        const context = new AudioContext();
        const tone = context.createOscillator();
        const out = context.createMediaStreamDestination();
        tone.connect(out);
        tone.start();
        heard.tracks.push(...out.stream.getTracks());
        return out.stream;
      }

      voiceRecorder(document.getElementById("root"), () => ({
        source,
        limit: given.limit,
        labels: VOICE_RECORDER_LABELS,
        onSend: ({ blob, seconds }: { blob: Blob; seconds: number }) =>
          heard.sent.push({ hasSound: blob.size > 0, seconds }),
        onError: () => heard.errors++,
      }));
      Object.assign(window, { heard, answer });
      if (!given.canRecord) Reflect.deleteProperty(window, "MediaRecorder");
    },
    { limit, isRefused, canRecord },
  );
  return page;
}

const answer = (page: Page) => page.evaluate(() => (window as any).answer());

const reach = (page: Page, state: string) =>
  page.waitForSelector(`#root[data-state="${state}"]`);

const look = (page: Page) =>
  page.evaluate(() => {
    const { sent, errors, tracks } = (window as any).heard;
    const status = '[data-slot="voice-recorder-status"]';
    return {
      state: document.getElementById("root")!.dataset.state,
      said: document.querySelector(status)!.textContent,
      isListening: tracks.some((track: any) => track.readyState === "live"),
      sent,
      errors,
    };
  });

describe("the level and the length", () => {
  it("shows silence as nothing and a loud slice as all of the bar", () => {
    const samples = new Float32Array(200).fill(0.5, 100);
    expect(loudness(samples, 2)).toEqual([0, 1]);
  });

  it("writes seconds, and minutes from the first", () => {
    expect(noteLength(3.9)).toBe("03s");
    expect(noteLength(65)).toBe("1:05");
  });
});

describe("voiceRecorder", () => {
  it("records, then sends the sound and lets the microphone go", async () => {
    const page = await start();
    await page.click(MAIN);
    await answer(page);
    await reach(page, "recording");
    await page.waitForTimeout(400);
    await page.click(END);
    await reach(page, "recorded");
    expect(await look(page)).toMatchObject({ isListening: false, sent: [] });

    await page.click(END);
    await page.waitForFunction(() => (window as any).heard.sent.length);
    const { state, said, sent } = await look(page);
    expect({ state, said }).toEqual({ state: undefined, said: "Sent" });
    expect(sent[0].hasSound).toBe(true);
    expect(sent[0].seconds).toBeGreaterThan(0.35);
  });

  it("plays the note and comes back at its end", async () => {
    const page = await start();
    await page.click(MAIN);
    await answer(page);
    await reach(page, "recording");
    await page.waitForTimeout(300);
    await page.click(MAIN);
    await reach(page, "recorded");
    await page.waitForTimeout(600);

    await page.click(MAIN);
    await reach(page, "playing");
    await reach(page, "recorded");
    expect((await look(page)).errors).toBe(0);
  });

  it("goes back to rest when the microphone is refused", async () => {
    const page = await start({ isRefused: true });
    await page.click(MAIN);
    await reach(page, "asking");
    await answer(page);
    await page.waitForSelector("#root:not([data-state])");
    expect(await look(page)).toMatchObject({
      errors: 1,
      said: "The microphone is not available",
    });
  });

  it("lets the microphone go when the browser cannot record", async () => {
    const page = await start({ canRecord: false });
    await page.click(MAIN);
    await answer(page);
    await page.waitForFunction(() => (window as any).heard.errors);
    expect(await look(page)).toMatchObject({
      state: undefined,
      isListening: false,
    });
  });

  it("lets go of a microphone that comes after Escape", async () => {
    const page = await start();
    await page.click(MAIN);
    await reach(page, "asking");
    await page.keyboard.press("Escape");
    await answer(page);
    await page.waitForFunction(() => (window as any).heard.tracks.length);
    await page.waitForTimeout(50);
    expect(await look(page)).toMatchObject({
      state: undefined,
      isListening: false,
    });
  });

  it("finishes by itself at the limit", async () => {
    const page = await start({ limit: 0.3 });
    await page.click(MAIN);
    await answer(page);
    await reach(page, "recorded");
    expect((await look(page)).isListening).toBe(false);
  });

  it("keeps recording after a double click, and sends nothing on cancel", async () => {
    const page = await start();
    await answer(page);
    await page.dblclick(MAIN);
    await reach(page, "recording");
    await page.waitForTimeout(200);
    expect((await look(page)).state).toBe("recording");

    await page.click(CANCEL);
    const { state, isListening, sent } = await look(page);
    expect({ state, isListening, sent }).toEqual({
      state: undefined,
      isListening: false,
      sent: [],
    });
  });
});
