// The disclosure panel's move: it keeps a child's margin inside its moving
// height, clips its overflow only while it moves, and turns its icon on the
// tokens the docs name. Driven through the real createPanel.

import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { bundleAsync } from "lightningcss";
import { chromium } from "playwright";
import { build } from "vite";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

/** tokens.css + components.css bundled the way a site loads them. */
async function siteCss(): Promise<string> {
  const sheet = async (file: string) => {
    const { code } = await bundleAsync({
      filename: fileURLToPath(new URL(file, import.meta.url)),
      resolver: {
        resolve: (specifier: string, from: string) =>
          specifier.startsWith(".")
            ? join(dirname(from), specifier)
            : require.resolve(specifier),
      },
    });
    return code.toString();
  };
  return (
    (await sheet("../src/tokens.css")) + (await sheet("../src/components.css"))
  );
}

/** createPanel from packages/ui, as a script the page can run. */
async function panelJs(): Promise<string> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL("../../ui/src/panel.ts", import.meta.url)),
        formats: ["iife"],
        name: "panel",
      },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error("no output");
  return result.output[0].code;
}

const PANELS = [
  ["accordion", "accordion-panel", "--accordion-panel-height"],
  ["collapsible", "collapsible-panel", "--collapsible-panel-height"],
] as const;

describe("a disclosure panel's move", () => {
  it.each(PANELS)(
    "keeps a child's margin inside the moving %s",
    async (_, part, size) => {
      const css = await siteCss();
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        const markup =
          part === "accordion-panel"
            ? `<div data-slot="accordion">
                 <div data-slot="accordion-item" data-open>
                   <h3 data-slot="accordion-header">
                     <button data-slot="accordion-trigger" data-open>Q</button>
                   </h3>
                   <div data-slot="accordion-panel"><p>answer</p></div>
                 </div>
               </div>`
            : `<div data-slot="collapsible" data-open>
                 <button data-slot="collapsible-trigger" data-open>T</button>
                 <div data-slot="collapsible-panel"><p>answer</p></div>
               </div>`;
        await page.setContent(`<style>${css}</style>${markup}`);

        const heights = await page.evaluate(
          ([partSel, sizeVar]) => {
            const panel = document.querySelector<HTMLElement>(
              `[data-slot="${partSel}"]`,
            )!;
            const box = panel.parentElement!;
            panel.style.transition = "none";
            panel.style.setProperty(sizeVar, "0px");
            panel.setAttribute("data-ending-style", "");
            const ending = box.getBoundingClientRect().height;
            panel.setAttribute("hidden", "until-found");
            const hidden = box.getBoundingClientRect().height;
            return { ending, hidden };
          },
          [part, size] as const,
        );

        // A margin that escapes the panel would keep its parent taller at
        // the end of a close than once the panel is hidden.
        expect(heights.ending).toBe(heights.hidden);
      } finally {
        await browser.close();
      }
    },
  );

  it.each(PANELS)(
    "clips a %s panel only while it moves",
    async (slot, part, size) => {
      const [css, js] = await Promise.all([siteCss(), panelJs()]);
      const browser = await chromium.launch();
      try {
        const page = await browser.newPage();
        await page.setContent(`<style>${css}</style>
          <div data-slot="${slot}">
            <div id="panel" data-slot="${part}" hidden="until-found"
                 style="position: relative; width: 12rem">
              <a href="#x">link</a>
              <span id="outside" style="position: absolute; left: 0; top: 100%">over</span>
            </div>
          </div>`);
        await page.addScriptTag({ content: js });

        const moves = await page.evaluate(async (sizeVar) => {
          type CreatePanel = (
            el: HTMLElement,
            size: string,
            onFind: () => void,
          ) => { open: () => void; close: () => void };
          const createPanel = (
            window as unknown as { panel: { createPanel: CreatePanel } }
          ).panel.createPanel;
          const el = document.getElementById("panel")!;
          const panel = createPanel(el, sizeVar, () => {});
          const overflow = () => getComputedStyle(el).overflow;
          const midMove = async () => {
            // A transition takes a frame to land in getAnimations().
            if (!el.getAnimations().length)
              await new Promise((r) => requestAnimationFrame(r));
            const moving = el.getAnimations().length > 0;
            el.getAnimations().forEach((a) => a.pause());
            const state = { moving, overflow: overflow() };
            el.getAnimations().forEach((a) => a.play());
            await Promise.all(el.getAnimations().map((a) => a.finished));
            return state;
          };

          panel.open();
          const midOpen = await midMove();
          const atRest = overflow();
          const child = document.getElementById("outside")!;
          const box = child.getBoundingClientRect();
          const outsideHit =
            document.elementFromPoint(
              box.left + box.width / 2,
              box.top + box.height / 2,
            ) === child;

          panel.close();
          const midClose = await midMove();
          // Releasing the clip is itself a delayed transition; wait it out
          // before reading the resting value.
          await Promise.all(el.getAnimations().map((a) => a.finished));
          return {
            midOpen,
            midClose,
            atRest,
            outsideHit,
            hidden: el.getAttribute("hidden"),
            restOverflow: overflow(),
          };
        }, size);

        expect(moves.midOpen).toEqual({ moving: true, overflow: "clip" });
        expect(moves.midClose).toEqual({ moving: true, overflow: "clip" });
        expect(moves.atRest).toBe("visible");
        // A child that overflows the open panel is painted and hit-testable.
        expect(moves.outsideHit).toBe(true);
        expect(moves.hidden).toBe("until-found");
        expect(moves.restOverflow).toBe("visible");
      } finally {
        await browser.close();
      }
    },
  );

  it("resolves the documented --accordion-turn defaults", async () => {
    const css = await siteCss();
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.setContent(`<style>${css}</style>
        <div data-slot="accordion">
          <button data-slot="accordion-trigger" data-open>Q</button>
        </div>`);

      const turn = await page.evaluate(() => {
        const trigger = document.querySelector<HTMLElement>(
          '[data-slot="accordion-trigger"]',
        )!;
        // The docs give the turn tokens' defaults as var(--accordion-*).
        trigger.style.setProperty(
          "--accordion-turn-duration",
          "var(--accordion-duration)",
        );
        trigger.style.setProperty(
          "--accordion-turn-ease",
          "var(--accordion-ease)",
        );
        trigger.style.setProperty("--accordion-duration", "400ms");
        trigger.style.setProperty("--accordion-ease", "ease-in");
        const icon = getComputedStyle(trigger, "::after");
        return {
          duration: icon.transitionDuration,
          ease: icon.transitionTimingFunction,
        };
      });

      expect(turn.duration).toBe("0.4s");
      expect(turn.ease).toBe("ease-in");
    } finally {
      await browser.close();
    }
  });
});
