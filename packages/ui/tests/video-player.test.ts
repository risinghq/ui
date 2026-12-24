import { chromium, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { bundle, ranged, silence } from "./media.ts";

const CAPTIONS = `WEBVTT

00:00:00.000 --> 00:00:10.000
You copy the folder,
just in case.

00:00:10.000 --> 00:00:20.000
Then you copy it again.
`;

// A <video> plays a WAV, so the test needs no codec. The page says 9:59 so the
// test sees the file's own 0:30 replace it.
const PAGE = `
  <div data-slot="video-player">
    <video controls playsinline preload="none" src="/talk.wav">
      <track kind="captions" src="/talk.vtt" default>
    </video>
    <button data-slot="video-start">Start</button>
    <button data-slot="video-retry">Try again</button>
    <div data-slot="video-caption"></div>
    <div data-slot="video-controls">
      <input type="range" data-slot="video-seek" min="0" max="599" step="0.1" value="0" aria-label="Seek">
      <span data-slot="video-hover"></span>
      <button data-slot="video-play" aria-pressed="false">Play</button>
      <button data-slot="video-mute" aria-pressed="false">Mute</button>
      <input type="range" data-slot="video-volume" min="0" max="1" step="0.05" value="1" aria-label="Volume">
      <span data-slot="video-time">0:00</span>
      <span data-slot="video-length">9:59</span>
      <button data-slot="video-speed">1×</button>
      <button data-slot="video-captions" aria-pressed="true">Captions</button>
      <button data-slot="video-fullscreen" aria-pressed="false">Full screen</button>
    </div>
  </div>
  <button>Outside</button>
  <script>
    window.stop = kit.videoPlayer(document.querySelector('[data-slot="video-player"]'));
  </script>`;

let script: string;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  script = await bundle("video-player.ts");
  browser = await chromium.launch();
});
afterAll(() => browser?.close());

/** Opens the page. While `down.media` is true the file answers 503. */
async function open(down = { media: false }, body = PAGE): Promise<Page> {
  const page = await browser.newPage({ hasTouch: true });
  const wav = silence(30);
  await page.route("http://kit.test/**", (route) => {
    const url = route.request().url();
    if (url.endsWith(".wav"))
      return route.fulfill(
        down.media
          ? { status: 503 }
          : ranged(wav, route.request().headers().range),
      );
    if (url.endsWith(".vtt"))
      return route.fulfill({ contentType: "text/vtt", body: CAPTIONS });
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<script>${script}</script>${body}`,
    });
  });
  await page.goto("http://kit.test/");
  return page;
}

const slot = (page: Page, name: string) =>
  page.locator(`[data-slot="video-${name}"]`);
const pressed = (page: Page, name: string) =>
  slot(page, name).getAttribute("aria-pressed");
const clip = <K extends "currentTime" | "muted" | "paused" | "controls">(
  page: Page,
  key: K,
): Promise<unknown> =>
  page.evaluate((k) => document.querySelector("video")![k], key);
const idle = (page: Page) =>
  page
    .locator('[data-slot="video-player"]')
    .evaluate((root) => root.hasAttribute("data-idle"));
const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

describe("video player", () => {
  it("replaces the browser's controls and hands focus on when it starts", async () => {
    const page = await open();
    expect(await clip(page, "controls")).toBe(false);

    await slot(page, "start").focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => pressed(page, "play")).toBe("true");
    expect(await focused(page)).toBe("Play");
    await expect.poll(() => slot(page, "length").textContent()).toBe("0:30");

    await page.keyboard.press("Space");
    await expect.poll(() => clip(page, "paused")).toBe(true);
    await page.close();
  });

  it("keeps the focus a dialog gave the video before the script ran", async () => {
    const focusFirst = "<script>document.querySelector('video').focus();";
    const page = await open(undefined, PAGE.replace("<script>", focusFirst));
    expect(await focused(page)).toBe("Start");

    await page.keyboard.press("k");
    await expect.poll(() => focused(page)).toBe("Play");
    await page.close();
  });

  it("writes the caption being said in its own box, until turned off", async () => {
    const page = await open();
    const modes = () =>
      page.evaluate(() => document.querySelector("track")!.track.mode);
    await slot(page, "start").click();
    const caption = slot(page, "caption");
    await expect
      .poll(() => caption.textContent())
      .toBe("You copy the folder,\njust in case.");
    // A showing track would be drawn over the picture as well.
    expect(await modes()).toBe("hidden");

    await slot(page, "seek").fill("12");
    await expect
      .poll(() => caption.textContent())
      .toBe("Then you copy it again.");

    await slot(page, "captions").click();
    expect(await caption.isHidden()).toBe(true);
    expect(await pressed(page, "captions")).toBe("false");
    await page.keyboard.press("c");
    await expect
      .poll(() => caption.textContent())
      .toBe("Then you copy it again.");
    await page.close();
  });

  it("answers its keys only while focus is inside", async () => {
    const page = await open();
    await slot(page, "start").click();
    await expect.poll(() => slot(page, "length").textContent()).toBe("0:30");
    await page.keyboard.press("k");
    await expect.poll(() => clip(page, "paused")).toBe(true);

    await slot(page, "seek").fill("10");
    await slot(page, "seek").focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => clip(page, "currentTime")).toBe(15);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => clip(page, "currentTime")).toBe(5);
    expect(await slot(page, "seek").getAttribute("aria-valuetext")).toBe(
      "0:05 of 0:30",
    );

    await page.keyboard.press("m");
    await expect.poll(() => pressed(page, "mute")).toBe("true");
    await page.getByText("Outside").focus();
    await page.keyboard.press("m");
    expect(await clip(page, "muted")).toBe(true);
    await page.close();
  });

  it("moves the volume, and unmutes to the one last settled on", async () => {
    const page = await open();
    const bar = slot(page, "volume");
    await slot(page, "start").focus();
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => bar.inputValue()).toBe("0.95");
    expect(await bar.getAttribute("aria-valuetext")).toBe("95%");

    // A drag to 0 passes through 0.4 before the finger lifts.
    await bar.evaluate((el: HTMLInputElement) => {
      for (const value of ["0.4", "0"]) {
        el.value = value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect.poll(() => pressed(page, "mute")).toBe("true");
    await slot(page, "mute").click();
    await expect.poll(() => bar.inputValue()).toBe("0.95");

    await page.reload();
    await expect.poll(() => bar.inputValue()).toBe("0.95");

    // The bar's own arrows move it once, and do not seek.
    await bar.focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => bar.inputValue()).toBe("0.9");
    expect(await clip(page, "currentTime")).toBe(0);
    await page.close();
  });

  it("steps through the speeds and back to the first", async () => {
    const page = await open();
    const speed = slot(page, "speed");
    const press = async (next: string) => {
      await speed.click();
      await expect.poll(() => speed.textContent()).toBe(next);
    };
    await press("1.25×");
    await press("1.5×");
    await press("2×");
    await press("0.75×");
    await press("1×");
    expect(await speed.getAttribute("aria-label")).toBe("Speed 1×");
    await page.close();
  });

  it("says the time under the pointer on the seek bar", async () => {
    const page = await open();
    await slot(page, "start").click();
    await expect.poll(() => slot(page, "length").textContent()).toBe("0:30");
    await slot(page, "seek").hover();
    await expect.poll(() => slot(page, "hover").textContent()).toBe("0:15");
    await page.close();
  });

  it("hides the controls while it plays, until the reader acts", async () => {
    const page = await open();
    await page.clock.install();
    await slot(page, "start").focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => clip(page, "paused")).toBe(false);
    expect(await idle(page)).toBe(false);
    await page.clock.runFor(3000);
    expect(await idle(page)).toBe(true);

    await page.keyboard.press("Tab");
    expect(await idle(page)).toBe(false);

    // A mouse resting on the controls keeps them.
    await slot(page, "play").hover();
    await page.clock.runFor(3000);
    expect(await idle(page)).toBe(false);

    await page.mouse.move(0, 600);
    await page.clock.runFor(3000);
    expect(await idle(page)).toBe(true);
    await page.keyboard.press("k");
    await expect.poll(() => clip(page, "paused")).toBe(true);
    await page.clock.runFor(3000);
    expect(await idle(page)).toBe(false);
    await page.close();
  });

  it("shows and hides the controls on a tap, without pausing", async () => {
    const page = await open();
    await slot(page, "start").tap();
    await expect.poll(() => clip(page, "paused")).toBe(false);
    await page.locator("video").tap();
    await expect.poll(() => idle(page)).toBe(true);
    await page.locator("video").tap();
    await expect.poll(() => idle(page)).toBe(false);
    expect(await clip(page, "paused")).toBe(false);
    await page.close();
  });

  it("fills the screen with its captions and controls", async () => {
    const page = await open();
    const filled = () =>
      page.evaluate(() =>
        document.fullscreenElement?.getAttribute("data-slot"),
      );
    await slot(page, "fullscreen").click();
    await expect.poll(() => pressed(page, "fullscreen")).toBe("true");
    expect(await filled()).toBe("video-player");
    await page.keyboard.press("f");
    await expect.poll(() => pressed(page, "fullscreen")).toBe("false");
    await page.close();
  });

  it("says a file failed, and plays it on another try", async () => {
    const down = { media: true };
    const page = await open(down);
    const root = page.locator('[data-slot="video-player"]');
    const failed = () => root.getAttribute("data-failed");
    await slot(page, "start").click();
    await expect.poll(failed).toBe("");

    down.media = false;
    await slot(page, "retry").click();
    await expect.poll(() => pressed(page, "play")).toBe("true");
    await expect.poll(() => clip(page, "currentTime")).toBeGreaterThan(0);
    expect(await failed()).toBe(null);
    expect(await focused(page)).toBe("Play");
    await page.close();
  });

  it("stops playing when it is torn down", async () => {
    const page = await open();
    await slot(page, "start").click();
    await expect.poll(() => clip(page, "paused")).toBe(false);
    await page.evaluate(() => (window as never as { stop(): void }).stop());
    expect(await clip(page, "paused")).toBe(true);
    await page.close();
  });
});
