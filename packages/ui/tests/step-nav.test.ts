import { fileURLToPath } from "node:url";

import { chromium, type Browser } from "playwright";
import { build } from "vite";
import { afterAll, beforeAll, expect, it } from "vitest";

const PAGE = `
  <span id="root" data-started>
    <button data-slot="step-nav-back">Back</button>
    <span data-slot="step-nav-next">Next</span>
    <button data-slot="step-nav-main"><span data-slot="step-nav-start">Start</span></button>
  </span>
  <button id="other">Other</button>`;

let script: string;
let browser: Browser;

beforeAll(async () => {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL("../src/step-nav.ts", import.meta.url)),
        formats: ["iife"],
        name: "kit",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  script = result.output[0].code;
  browser = await chromium.launch();
});

afterAll(() => browser?.close());

/** Goes back before the start, as a component does it, with `held` in focus. */
async function goBackFrom(held: string) {
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.addScriptTag({ content: script });
  const focus = await page.evaluate(async (selector) => {
    const root = document.getElementById("root")!;
    const back = root.querySelector<HTMLElement>("[data-slot=step-nav-back]")!;
    (window as any).kit.stepNav(root);
    back.focus();
    document.querySelector<HTMLElement>(selector)!.focus();

    back.inert = true;
    root.removeAttribute("data-started");
    await new Promise((done) => setTimeout(done, 50));
    const { id, dataset } = document.activeElement as HTMLElement;
    return id || dataset.slot;
  }, held);
  await page.close();
  return focus;
}

it("hands the focus on when the way back leaves, and only then", async () => {
  expect(await goBackFrom("[data-slot=step-nav-back]")).toBe("step-nav-main");
  expect(await goBackFrom("#other")).toBe("other");
});
