// A Vitest setup file. Each worker starts one Chromium and keeps it until the
// worker ends, so `chromium.launch()` in a test costs a start only once. What a
// launch returns behaves as a browser of its own: `close()` closes the pages
// and contexts opened through it and no others.
//
// Vitest must run with `isolate: false`, or each file gets a new worker. A
// launch with options still starts its own browser.

import { type Browser, type BrowserContext, chromium } from "playwright";

// Vitest runs this file again for each test file of the worker.
const worker = globalThis as { isBrowserKept?: boolean };

function shareOf(browser: Browser): Browser {
  const contexts: BrowserContext[] = [];
  const share: Browser = Object.create(browser);

  share.newContext = async (options) => {
    const context = await browser.newContext(options);
    contexts.push(context);
    return context;
  };
  share.newPage = async (options) => {
    const page = await browser.newPage(options);
    contexts.push(page.context());
    return page;
  };
  share.close = async () => {
    await Promise.all(contexts.map((context) => context.close()));
  };
  return share;
}

function keepBrowser(): void {
  const start = chromium.launch.bind(chromium);
  let kept: Promise<Browser> | undefined;

  chromium.launch = async (options) => {
    if (options) return start(options);
    kept ??= start();
    return shareOf(await kept);
  };
}

if (!worker.isBrowserKept) {
  worker.isBrowserKept = true;
  keepBrowser();
}
