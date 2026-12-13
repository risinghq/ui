/**
 * `ui diff`: screenshots each page on two running servers and counts the
 * pixels that differ at threshold 0. Every page is shot at a desk and a phone
 * viewport, in light and dark, with reduced motion, after the network is idle
 * and the fonts have loaded. The two PNGs are decoded and compared on a canvas
 * in the same Chromium, so the diff needs Playwright and nothing else.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { Browser, BrowserContext, Page } from "playwright";

export const VIEWPORTS = [
  { name: "desk", width: 1366, height: 900 },
  { name: "phone", width: 390, height: 844 },
] as const;
export const SCHEMES = ["light", "dark"] as const;

export interface DiffPage {
  path: string;
  /** A selector clicked after load, to shoot an open menu or dialog. */
  click?: string;
}

export interface DiffOptions {
  before: string;
  after: string;
  pages: DiffPage[];
  cookies?: Array<{ name: string; value: string }>;
  /** Where the before, after and diff PNGs of a differing shot go. */
  out: string;
}

export interface ShotResult {
  path: string;
  viewport: string;
  scheme: string;
  /** Differing pixels; a size mismatch counts every pixel outside the overlap. */
  pixels: number;
}

const INSTALL =
  "bun add -d playwright && bunx playwright install chromium-headless-shell";

async function launch(): Promise<Browser> {
  let playwright: typeof import("playwright");
  try {
    playwright = await import("playwright");
  } catch {
    throw new Error(`ui diff needs Playwright: ${INSTALL}`);
  }
  try {
    return await playwright.chromium.launch();
  } catch (error) {
    throw new Error(`Playwright found no Chromium: ${INSTALL}`, {
      cause: error,
    });
  }
}

/** Shot pairs in flight at once; more makes the servers the bottleneck. */
const CONCURRENCY = 4;

export async function diffPages(options: DiffOptions): Promise<ShotResult[]> {
  const browser = await launch();
  try {
    const compare = await browser.newPage();
    const jobs = SCHEMES.flatMap((scheme) =>
      VIEWPORTS.flatMap((viewport) =>
        options.pages.map((target) => ({ scheme, viewport, target })),
      ),
    );
    const results: ShotResult[] = Array.from({ length: jobs.length });
    let next = 0;
    // Each runner takes the next job until none is left.
    const runner = async (): Promise<void> => {
      const index = next++;
      const job = jobs[index];
      if (!job) return;
      results[index] = await diffPair(browser, compare, options, job);
      return runner();
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, runner));
    return results;
  } finally {
    await browser.close();
  }
}

/** Shoots one page on both servers in a fresh context and compares them. */
async function diffPair(
  browser: Browser,
  compare: Page,
  options: DiffOptions,
  job: {
    scheme: (typeof SCHEMES)[number];
    viewport: (typeof VIEWPORTS)[number];
    target: DiffPage;
  },
): Promise<ShotResult> {
  const { scheme, viewport, target } = job;
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    colorScheme: scheme,
    reducedMotion: "reduce",
  });
  try {
    await addCookies(context, options);
    const shotOn = async (base: string) =>
      shoot(await context.newPage(), base, target);
    const [before, after] = await Promise.all([
      shotOn(options.before),
      shotOn(options.after),
    ]);
    const result = {
      path: target.path,
      viewport: viewport.name,
      scheme,
      pixels: 0,
    };
    if (before.equals(after)) return result;
    const diff = await countPixels(compare, before, after);
    result.pixels = diff.pixels;
    if (diff.pixels) save(options.out, result, before, after, diff.png);
    return result;
  } finally {
    await context.close();
  }
}

async function addCookies(context: BrowserContext, options: DiffOptions) {
  const cookies = options.cookies ?? [];
  await context.addCookies(
    [options.before, options.after].flatMap((url) =>
      cookies.map(({ name, value }) => ({
        name,
        value,
        url: new URL(url).origin,
        secure: name.startsWith("__Host-") || name.startsWith("__Secure-"),
      })),
    ),
  );
}

async function shoot(
  page: Page,
  base: string,
  target: DiffPage,
): Promise<Buffer> {
  const url = new URL(target.path, base).href;
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response?.ok())
    throw new Error(`${url} answered ${response?.status() ?? "nothing"}`);
  await page.evaluate(() => document.fonts.ready);
  if (target.click) await page.locator(target.click).first().click();
  await page.waitForTimeout(300);
  return page.screenshot({
    fullPage: true,
    animations: "disabled",
    caret: "hide",
  });
}

async function countPixels(
  page: Page,
  before: Buffer,
  after: Buffer,
): Promise<{ pixels: number; png: Buffer }> {
  const result = await page.evaluate(
    async ([a, b]) => {
      const decode = async (base64: string) => {
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const bitmap = await createImageBitmap(
          new Blob([bytes], { type: "image/png" }),
          {
            colorSpaceConversion: "none",
            premultiplyAlpha: "none",
          },
        );
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const context = canvas.getContext("2d")!;
        context.drawImage(bitmap, 0, 0);
        return context.getImageData(0, 0, bitmap.width, bitmap.height);
      };
      const [x, y] = await Promise.all([decode(a), decode(b)]);
      const width = Math.max(x.width, y.width);
      const height = Math.max(x.height, y.height);
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d")!;
      const out = context.createImageData(width, height);
      let pixels = 0;
      for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
          const o = (row * width + col) * 4;
          const inside =
            row < x.height && row < y.height && col < x.width && col < y.width;
          const i = (row * x.width + col) * 4;
          const j = (row * y.width + col) * 4;
          const same =
            inside &&
            x.data[i] === y.data[j] &&
            x.data[i + 1] === y.data[j + 1] &&
            x.data[i + 2] === y.data[j + 2] &&
            x.data[i + 3] === y.data[j + 3];
          if (same) {
            const grey = x.data[i]! * 0.1 + 230;
            out.data.set([grey, grey, grey, 255], o);
          } else {
            pixels++;
            out.data.set([255, 0, 0, 255], o);
          }
        }
      }
      context.putImageData(out, 0, 0);
      const blob = await canvas.convertToBlob({ type: "image/png" });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = "";
      for (let k = 0; k < bytes.length; k += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
      }
      return { pixels, png: btoa(binary) };
    },
    [before.toString("base64"), after.toString("base64")] as const,
  );
  return { pixels: result.pixels, png: Buffer.from(result.png, "base64") };
}

function save(
  out: string,
  shot: ShotResult,
  before: Buffer,
  after: Buffer,
  diff: Buffer,
) {
  mkdirSync(out, { recursive: true });
  const slug =
    shot.path.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "index";
  const stem = join(out, `${slug}-${shot.viewport}-${shot.scheme}`);
  writeFileSync(`${stem}-before.png`, before);
  writeFileSync(`${stem}-after.png`, after);
  writeFileSync(`${stem}-diff.png`, diff);
}
