// Runs the same tests on a scene of every framework.
//
// `eachFramework` takes the name of a scene file and a function that writes the
// tests. That function is given `open`, which shows one scene on a new page.

import {
  chromium,
  type Browser,
  type BrowserContextOptions,
  type Page,
} from "playwright";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  inject,
} from "vitest";

const FRAMEWORKS = ["react", "solid", "svelte", "vue"] as const;

export type Framework = (typeof FRAMEWORKS)[number];

type Open = (scene: string, options?: BrowserContextOptions) => Promise<Page>;

export function eachFramework(
  file: string,
  tests: (open: Open, framework: Framework) => void,
): void {
  describe.each(FRAMEWORKS)("%s", (framework) => {
    let browser: Browser;
    let pages: Page[] = [];

    beforeAll(async () => {
      browser = await chromium.launch();
    });
    afterEach(async () => {
      const unexpected = pages.flatMap((page) => problems.get(page) ?? []);
      await Promise.all(pages.map((page) => page.close()));
      pages = [];
      expect(unexpected, "errors and warnings of the page").toEqual([]);
    });
    afterAll(() => browser?.close());

    async function open(scene: string, options?: BrowserContextOptions) {
      const page = await browser.newPage(options);
      pages.push(page);
      listen(page);
      page.setDefaultTimeout(5_000);
      // The first page of a run waits for the scenes to be built.
      const address = `${inject("scenes")}/${framework}/${file}/${scene}`;
      const answer = await page.goto(address, { timeout: 60_000 });
      if (!answer?.ok()) throw new Error(await answer?.text());
      await page.locator("#root > *").first().waitFor({ state: "attached" });
      return page;
    }

    tests(open, framework);
  });
}

/** What each open page did wrong: errors nobody caught, and warnings. */
const problems = new WeakMap<Page, string[]>();

function listen(page: Page) {
  const found: string[] = [];
  problems.set(page, found);
  page.on("pageerror", (error) => found.push(error.message));
  page.on("console", (message) => {
    if (/warning|error/.test(message.type())) found.push(message.text());
  });
}

/** Takes the problems a test causes on purpose, so they do not fail it. */
export function takeProblems(page: Page): string[] {
  return problems.get(page)?.splice(0) ?? [];
}
