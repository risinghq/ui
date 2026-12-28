// Loads every built page in headless Chrome, in each colour scheme, at a phone
// width, a desktop width and just above the 48rem fold. Fails on a page that
// scrolls sideways, on text below WCAG AA contrast, on a link to a page or an
// anchor that does not exist, on an error the page throws, on a Tab stop that
// is hidden or shows no focus ring, and on a menu the keyboard cannot use.
// `bun scripts/pages.ts REGEX` checks only the paths that match.

import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { availableParallelism } from "node:os";
import { extname, join } from "node:path";

import { type Browser, chromium, type Page } from "playwright";

const DIST = join(import.meta.dirname, "../apps/site/dist");
const WIDTHS = [390, 1440];
/** Just above the 48rem fold, where a site header is at its tightest. */
const FOLD_EDGE = 768;
const FOCUS_STOPS = 25;
const SCHEMES = ["light", "dark"] as const;
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};

/** The built file a URL path serves, or undefined when there is none. */
function fileFor(path: string): string | undefined {
  const file = join(DIST, decodeURIComponent(path));
  if (!existsSync(file)) return undefined;
  if (!statSync(file).isDirectory()) return file;
  const index = join(file, "index.html");
  return existsSync(index) ? index : undefined;
}

function serve(): Promise<{ origin: string; close: () => void }> {
  const server = createServer((request, response) => {
    const file = fileFor(new URL(request.url ?? "/", "http://x").pathname);
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const headers = { "content-type": type, "cache-control": "max-age=3600" };
    response.writeHead(200, headers).end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({
        origin: `http://127.0.0.1:${port}`,
        close: () => server.close(),
      });
    });
  });
}

/**
 * The visible text below AA. Runs in the page. A canvas paints each colour, so
 * any CSS colour reads as the sRGB the screen shows. A background image is not
 * measured.
 */
function lowContrast(): string[] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const painted = new Map<string, number>();
  /** The luminance of the layers, painted bottom first. */
  const paint = (layers: [color: string, alpha: number][]) => {
    const key = layers.join();
    const known = painted.get(key);
    if (known !== undefined) return known;
    context.clearRect(0, 0, 1, 1);
    for (const [color, alpha] of layers) {
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }
    const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data;
    const linear = (byte: number) => {
      const c = byte / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const luminance =
      0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
    painted.set(key, luminance);
    return luminance;
  };

  type Backdrop = { layers: [color: string, alpha: number][]; opacity: number };
  const backdrops = new Map<Element, Backdrop>();
  // A canvas resolves the system colour without the page's scheme.
  const isDark = matchMedia("(prefers-color-scheme: dark)").matches;
  const canvasColor = isDark ? "#121212" : "#fff";
  /** The backgrounds under an element's text, and the opacity it draws with. */
  const backdropOf = (element: Element | null): Backdrop => {
    if (!element) return { layers: [[canvasColor, 1]], opacity: 1 };
    const known = backdrops.get(element);
    if (known) return known;
    const parent = backdropOf(element.parentElement);
    const { backgroundColor, opacity } = getComputedStyle(element);
    const isClear = backgroundColor === "rgba(0, 0, 0, 0)";
    const backdrop: Backdrop = {
      layers: isClear
        ? parent.layers
        : [...parent.layers, [backgroundColor, 1]],
      opacity: parent.opacity * Number(opacity),
    };
    backdrops.set(element, backdrop);
    return backdrop;
  };

  const failures: string[] = [];
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement!;
    if (!walker.currentNode.textContent?.trim() || seen.has(element)) continue;
    seen.add(element);
    if (
      !element.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      }) ||
      element.closest(
        "script, style, [aria-hidden=true], :disabled, [aria-disabled=true], [inert]",
      )
    )
      continue;
    const style = getComputedStyle(element);
    const isSvg = element instanceof SVGElement;
    const box = element.getBoundingClientRect();
    // A one-pixel box is text for screen readers only.
    if (box.width < 2 || box.height < 2) continue;
    if (!isSvg && style.webkitTextFillColor === "rgba(0, 0, 0, 0)") continue;

    const { layers, opacity } = backdropOf(element);
    const ground = paint(layers);
    const ink = paint([...layers, [isSvg ? style.fill : style.color, opacity]]);
    const ratio =
      (Math.max(ground, ink) + 0.05) / (Math.min(ground, ink) + 0.05);
    const size = Number.parseFloat(style.fontSize);
    const isLarge =
      size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    if (ratio >= (isLarge ? 3 : 4.5)) continue;
    const name =
      element.closest<HTMLElement>("[data-slot]")?.dataset.slot ??
      element.getAttribute("class") ??
      "";
    failures.push(
      `contrast ${ratio.toFixed(2)}: <${element.localName}> in "${name}", "${element.textContent!.trim().slice(0, 40)}"`,
    );
  }
  return failures;
}

/**
 * The element that reaches furthest past the right edge when the page scrolls
 * sideways, or undefined when it does not. Runs in the page.
 */
function wideElement(): string | undefined {
  const edge = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth <= edge) return undefined;
  let widest: Element | undefined;
  let right = edge;
  // What a scroll container holds scrolls inside it, so the walk skips it.
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_ELEMENT,
    (node) =>
      node.parentElement !== document.body &&
      getComputedStyle(node.parentElement!).overflowX !== "visible"
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  );
  while (walker.nextNode()) {
    const element = walker.currentNode as Element;
    // The keyboard check may have scrolled the page sideways to a focused control.
    const end = element.getBoundingClientRect().right + scrollX;
    if (end > right) [widest, right] = [element, end];
  }
  if (!widest) return `the page is wider than ${edge}px`;
  const name = widest.getAttribute("class") ?? "";
  return `<${widest.localName}> "${name}" ends at ${Math.round(right)}px of ${edge}px`;
}

const idsByFile = new Map<string, Set<string>>();
/** Whether the built page has an element with this id. */
function hasAnchor(file: string, id: string): boolean {
  let ids = idsByFile.get(file);
  if (!ids) {
    const html = readFileSync(file, "utf8");
    ids = new Set([...html.matchAll(/\sid="?([^"\s>]+)/g)].map((m) => m[1]!));
    idsByFile.set(file, ids);
  }
  return ids.has(id);
}

/** What is wrong with a link on the page at `from`, if anything. */
function deadLink(from: URL, href: string): string | undefined {
  const url = new URL(href, from);
  if (url.origin !== from.origin) return undefined;
  const file = fileFor(url.pathname);
  if (!file) return `dead link: ${href}`;
  const id = decodeURIComponent(url.hash.slice(1));
  if (id && file.endsWith(".html") && !hasAnchor(file, id))
    return `dead anchor: ${href}`;
  return undefined;
}

/**
 * What is wrong with the focused element, if anything: focus a reader cannot
 * see, or no ring to show where it is. Runs in the page.
 */
function badFocus(): string | undefined {
  const at = document.activeElement;
  if (!at || at === document.body) return undefined;
  const name = `<${at.localName}> "${at.getAttribute("aria-label") ?? at.getAttribute("class") ?? at.textContent?.trim().slice(0, 30) ?? ""}"`;
  // Focus inside a frame belongs to the framed page, which is checked itself.
  if (at.localName === "iframe") return undefined;
  const box = at.getBoundingClientRect();
  const isHidden =
    !at.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
    box.width * box.height < 4;
  const ringOf = (el: Element, pseudo?: string) => {
    const style = getComputedStyle(el, pseudo);
    const outline =
      style.outlineStyle !== "none" &&
      Number.parseFloat(style.outlineWidth) > 0;
    return outline || style.boxShadow !== "none"
      ? `${style.outlineStyle} ${style.outlineWidth} ${style.boxShadow}`
      : undefined;
  };
  if (!isHidden && ringOf(at)) return undefined;
  // A field set in a box, like a chat composer, or a hidden native input in a
  // slider thumb, lets the box draw the ring. A table row link draws it on its
  // ::after, which covers the row. Either counts only when drawn because of the
  // focus, so a shadow the box always has does not pass.
  const boxes: [Element, string?][] = [
    [at, "::before"],
    [at, "::after"],
  ];
  for (let el = at.parentElement; boxes.length < 5 && el; el = el.parentElement)
    boxes.push([el]);
  const focused = boxes.map(([el, pseudo]) => ringOf(el, pseudo));
  (at as HTMLElement).blur();
  const blurred = boxes.map(([el, pseudo]) => ringOf(el, pseudo));
  (at as HTMLElement).focus({ preventScroll: true });
  const isDrawn = boxes.some(
    (_, i) => focused[i] !== undefined && focused[i] !== blurred[i],
  );
  if (isDrawn) return undefined;
  return isHidden
    ? `focus lands on hidden ${name}`
    : `focus shows no ring on ${name}`;
}

/**
 * Tabs through the first stops of the page and reports each bad focus. The
 * browser handles keys in the order they arrive, so they are sent together, and
 * the page judges each stop when its key comes up.
 */
async function checkFocus(page: Page): Promise<string[]> {
  await page.evaluate(`{
    ${badFocus}
    document.activeElement?.blur();
    window.focusFailures = [];
    window.judgeFocus = () => window.focusFailures.push(badFocus());
    addEventListener("keyup", window.judgeFocus, true);
  }`);

  const tab = { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 };
  const session = await page.context().newCDPSession(page);
  const presses = Array.from({ length: FOCUS_STOPS }, () => [
    session.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...tab }),
    session.send("Input.dispatchKeyEvent", { type: "keyUp", ...tab }),
  ]);
  await Promise.all(presses.flat());
  await session.detach();

  const found = await page.evaluate<(string | undefined)[]>(`{
    removeEventListener("keyup", window.judgeFocus, true);
    window.focusFailures;
  }`);
  const failures = found.filter((failure) => failure !== undefined);
  return [...new Set(failures)].map((failure) => `keyboard: ${failure}`);
}

/** What the keyboard meets on a page with a menu button, as real key presses. */
async function checkKeyboard(page: Page): Promise<string[]> {
  await page.waitForFunction(
    () => !document.querySelector("astro-island[ssr][client=load]"),
  );
  const failures = await checkFocus(page);
  if (!(await page.$("[data-nav-toggle]"))) return failures;
  // The next Tab starts from the top of the document again, as on a fresh
  // load: Chrome keeps a removed focus target's place as its starting point.
  await page.evaluate(() => {
    const start = document.createElement("span");
    start.tabIndex = -1;
    document.body.prepend(start);
    start.focus();
    start.remove();
  });
  const isFocusIn = (selector: string) =>
    page.evaluate(
      (within) => !!document.activeElement?.closest(within),
      selector,
    );

  await page.keyboard.press("Tab");
  if (await isFocusIn('a[href="#main"]')) {
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    const isPastHeader = await page.evaluate(() => {
      const main = document.getElementById("main")!;
      const at = document.activeElement!;
      const place = main.compareDocumentPosition(at);
      return (
        at === document.body || !(place & Node.DOCUMENT_POSITION_PRECEDING)
      );
    });
    if (!isPastHeader) failures.push("keyboard: the skip link skips nothing");
  } else {
    failures.push("keyboard: the first Tab is not on a skip link to #main");
  }

  await page.setViewportSize({ width: WIDTHS[0]!, height: 900 });
  const toggle = page.locator("[data-nav-toggle]:visible").first();
  if (!(await toggle.count())) return failures;
  await toggle.press("Enter");
  const sheet = ".site-links, .app-sidebar";
  const reach = `${sheet}, .site-header, .app-header, [data-nav-toggle]`;
  if (!(await isFocusIn(sheet)))
    failures.push("keyboard: opening the menu leaves focus outside it");
  for (const [end, key] of [
    ["first", "Shift+Tab"],
    ["last", "Tab"],
  ] as const) {
    await page.locator(":is(.site-links, .app-sidebar) a")[end]().focus();
    await page.keyboard.press(key);
    const isLost = await page.evaluate(
      (within) =>
        document.activeElement !== document.body &&
        !document.activeElement?.closest(within),
      reach,
    );
    if (isLost)
      failures.push(`keyboard: ${key} leaves the open menu for the page`);
  }
  await page.keyboard.press("Escape");
  if (!(await isFocusIn("[data-nav-toggle]")))
    failures.push("keyboard: Escape does not return focus to the menu button");
  // A carousel or marquee keeps inert elements of its own, so only the elements
  // beside the menu and its ancestors count.
  const isLeftOpen = await page.evaluate(() => {
    if (document.documentElement.hasAttribute("data-nav-open")) return true;
    const starts = document.querySelectorAll(
      ".site-links, .app-sidebar, [data-nav-toggle]",
    );
    for (const start of starts)
      for (let at: Element | null = start; at; at = at.parentElement)
        if (at.parentElement?.querySelector(":scope > [inert]")) return true;
    return false;
  });
  if (isLeftOpen)
    failures.push("keyboard: Escape leaves the page behind the menu");
  return failures;
}

/** Where a page that only redirects sends the reader. */
const REDIRECT = /http-equiv="?refresh"?[^>]*url=([^"\s>]+)/i;

/**
 * A page that loads one built page after another, so Chrome keeps its process
 * and the assets the pages share. Each load finds empty storage, as on a
 * reader's first visit.
 */
async function openPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    if (window !== top) return;
    localStorage.clear();
    sessionStorage.clear();
  });
  return page;
}

async function checkPage(
  page: Page,
  origin: string,
  path: string,
): Promise<Set<string>> {
  const failures = new Set<string>();
  const target = REDIRECT.exec(readFileSync(fileFor(path)!, "utf8"))?.[1];
  if (target) {
    const dead = deadLink(new URL(origin + path), target);
    return dead ? failures.add(dead) : failures;
  }
  // Leaving the last page first keeps it from laying out again at this size.
  await page.goto("about:blank");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ colorScheme: "light" });
  page.on("pageerror", (error) => failures.add(`error: ${error.message}`));
  await page.goto(origin + path, { waitUntil: "load" });
  for (const failure of await checkKeyboard(page)) failures.add(failure);
  // A scheme switch would otherwise be measured halfway through a transition.
  await page.addStyleTag({
    content: "*, ::before, ::after { transition: none !important }",
  });
  await page.setViewportSize({ width: FOLD_EDGE, height: 900 });
  const tight = await page.evaluate(wideElement);
  if (tight) failures.add(`overflow: ${tight} (${FOLD_EDGE}px)`);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(wideElement);
    if (overflow) failures.add(`overflow: ${overflow} (${width}px)`);
    for (const colorScheme of SCHEMES) {
      await page.emulateMedia({ colorScheme });
      for (const failure of await page.evaluate(lowContrast))
        failures.add(`${failure} (${colorScheme}, ${width}px)`);
    }
  }
  // A component's example links to "#name" to stay on the page.
  const links = await page.$$eval("a[href]", (anchors) =>
    anchors
      .filter((a) => !a.closest(".example-preview"))
      .map((a) => {
        const href = a.getAttribute("href")!;
        const id = decodeURIComponent(href.slice(1));
        const isHere = href.startsWith("#");
        return { href, isHere, isFound: !id || !!document.getElementById(id) };
      }),
  );
  for (const { href, isHere, isFound } of links) {
    if (isHere && !isFound) failures.add(`dead anchor: ${href}`);
    const dead = isHere ? undefined : deadLink(new URL(origin + path), href);
    if (dead) failures.add(dead);
  }
  page.removeAllListeners("pageerror");
  return failures;
}

const only = new RegExp(process.argv[2] ?? "");
const paths = globSync("**/index.html", { cwd: DIST })
  .map((file) => `/${file.replace(/index\.html$/, "")}`)
  .filter((path) => only.test(path))
  .toSorted();
if (!paths.length) throw new Error(`No built page matches ${only} in ${DIST}`);

const server = await serve();
// Scenes are not text, and drawing them in software takes most of the time.
const browser = await chromium.launch({ args: ["--disable-3d-apis"] });
const failed = new Map<string, Set<string>>();
const queue = [...paths];
await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
    const page = await openPage(browser);
    for (let path = queue.shift(); path; path = queue.shift()) {
      const failures = await checkPage(page, server.origin, path);
      if (failures.size) failed.set(path, failures);
    }
  }),
);
await browser.close();
server.close();

for (const [path, failures] of failed)
  console.error(`${path}\n  ${[...failures].join("\n  ")}`);
console.log(`${paths.length} pages, ${failed.size} with failures`);
process.exit(failed.size ? 1 : 0);
