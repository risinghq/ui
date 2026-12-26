/**
 * `ui look`: opens a built page on a phone and a desk, takes the pictures a
 * person judges it by, and lists the defects a script can see.
 */
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type { Browser, Page } from "playwright";

import { launch } from "./browser.ts";
import { findCollisions } from "./collisions.ts";
import { findBareDrawing, findScaledLabels } from "./drawings.ts";
import { findFallbackText } from "./fonts.ts";
import { findEmptySides, findUnevenEdges } from "./layout.ts";
import { findRepeatedSections } from "./sections.ts";

const VIEWPORTS = [
  { name: "phone", width: 390, height: 844, isTouch: true },
  { name: "desk", width: 1440, height: 900, isTouch: false },
] as const;

/** Time for entrance motion to settle before the pictures. */
const SETTLE_MS = 800;
const MIN_PICTURE_PERCENT = 30;

export interface LookOptions {
  /** Built HTML files or URLs. */
  targets: string[];
  /** A page people visit: it needs a main picture and sections that differ. */
  site: boolean;
  /** Where the pictures go. */
  out: string;
  /** An open browser to use, which the caller closes; omit to launch one. */
  browser?: Browser;
}

export interface Look {
  target: string;
  viewport: string;
  defects: string[];
}

export async function lookAt(options: LookOptions): Promise<Look[]> {
  const urls = options.targets.map(address);
  mkdirSync(options.out, { recursive: true });

  const browser = options.browser ?? (await launch("ui look"));
  try {
    return await Promise.all(
      options.targets.flatMap((target, index) =>
        VIEWPORTS.map(async (viewport) => ({
          target,
          viewport: viewport.name,
          defects: await lookOnce(browser, options, {
            url: urls[index]!,
            viewport,
            stem: join(options.out, `${slug(target)}-${viewport.name}`),
          }),
        })),
      ),
    );
  } finally {
    if (!options.browser) await browser.close();
  }
}

function address(target: string): string {
  if (/^https?:/.test(target)) return target;
  const file = resolve(target);
  if (!existsSync(file)) throw new Error(`${target} does not exist`);
  return pathToFileURL(file).href;
}

function slug(target: string): string {
  return target.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "index";
}

async function lookOnce(
  browser: Browser,
  options: LookOptions,
  shot: { url: string; viewport: (typeof VIEWPORTS)[number]; stem: string },
): Promise<string[]> {
  const { width, height, name, isTouch } = shot.viewport;
  const page = await browser.newPage({
    viewport: { width, height },
    // Not isMobile: it zooms out until a page that is too wide fits.
    hasTouch: isTouch,
  });
  const defects: string[] = [];
  page.on("pageerror", (error) =>
    defects.push(`script error: ${error.message}`),
  );

  try {
    await open(page, shot.url);
    await page.screenshot({ path: `${shot.stem}-first.png` });
    await page.screenshot({ path: `${shot.stem}-page.png`, fullPage: true });

    defects.push(...(await page.evaluate(findDefects)));
    defects.push(...(await page.evaluate(findFallbackText)));
    defects.push(...(await page.evaluate(findCollisions)));
    defects.push(...(await page.evaluate(findScaledLabels)));

    if (options.site) defects.push(...(await page.evaluate(findEmDashes)));

    if (options.site && name === "phone") {
      defects.push(...(await page.evaluate(findCutTables)));
      defects.push(...(await page.evaluate(findShortButtons)));
    }

    if (options.site && name === "desk") {
      const covered = await page.evaluate(mainPicturePercent);
      if (covered < MIN_PICTURE_PERCENT)
        defects.push(
          `no main picture: the largest one covers ${covered}% of the first screen, under ${MIN_PICTURE_PERCENT}%`,
        );
      defects.push(...(await page.evaluate(findBareDrawing)));
      defects.push(...(await page.evaluate(findRepeatedSections)));
      defects.push(...(await page.evaluate(findUnevenEdges)));
      defects.push(...(await page.evaluate(findEmptySides)));
    }
    return defects;
  } finally {
    await page.close();
  }
}

async function open(page: Page, url: string): Promise<void> {
  const response = await page.goto(url);
  // A file has no HTTP answer to check.
  if (!url.startsWith("file:") && !response?.ok())
    throw new Error(`${url} answered ${response?.status() ?? "nothing"}`);

  // A headless browser hides the scrollbar and keeps the room the page reserves
  // for it, which the pictures would show as an empty stripe.
  await page.evaluate(() =>
    document.documentElement.style.setProperty(
      "scrollbar-gutter",
      "auto",
      "important",
    ),
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE_MS);
}

/** Runs in the page, so it uses nothing from this file. */
function findDefects(): string[] {
  const MIN_TEXT_PX = 12;
  const MAX_LABEL_PX = 15;
  const MAX_EYEBROW_PX = 16;
  const MAX_LABEL_LENGTH = 50;
  const LARGE_TEXT_PX = 24;
  const MIN_FIELD_PX = 16;
  const PHONE_BELOW_PX = 500;

  const canvas = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })!;

  const ownText = (el: Element) =>
    [...el.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  const quoted = (els: Element[]) =>
    [...new Set(els.map((el) => `"${ownText(el).slice(0, 32)}"`))]
      .slice(0, 4)
      .join(", ");
  const fontSize = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

  const rgba = (colour: string) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = colour;
    canvas.fillRect(0, 0, 1, 1);
    return [...canvas.getImageData(0, 0, 1, 1).data];
  };
  const luminance = (colour: number[]) => {
    const [red, green, blue] = colour
      .slice(0, 3)
      .map((channel) => channel / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
  };

  // null when a picture or a see-through layer is behind the text: only an eye
  // can judge that.
  const ground = (el: Element) => {
    for (let at: Element | null = el; at; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (style.backgroundImage !== "none") return null;
      const colour = rgba(style.backgroundColor);
      if (colour[3] === 255) return colour;
      if (colour[3]! > 0) return null;
      if (style.position === "absolute") return groundUnder(el);
    }
    return [255, 255, 255, 255];
  };

  // A positioned box can sit on a sibling, so its ground is what the screen
  // paints under it and not its parents' colour. Only the window scrolls:
  // scrollIntoView also moves a box that hides its overflow, and leaves it so.
  const groundUnder = (el: Element) => {
    const middle = scrollY + el.getBoundingClientRect().top - innerHeight / 2;
    scrollTo({ top: middle, behavior: "instant" });
    const box = el.getBoundingClientRect();
    const layers = document.elementsFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    if (!layers.includes(el)) return null;

    for (const layer of layers.slice(layers.indexOf(el))) {
      const style = getComputedStyle(layer);
      const isPicture = layer.closest("svg, img, picture, canvas, video");
      if (isPicture || style.backgroundImage !== "none") return null;
      const colour = rgba(style.backgroundColor);
      if (colour[3] === 255) return colour;
      if (colour[3]! > 0) return null;
    }
    return [255, 255, 255, 255];
  };
  const isFaint = (el: Element) => {
    const behind = ground(el);
    if (!behind) return false;
    const text = luminance(rgba(getComputedStyle(el).color));
    const back = luminance(behind);
    const ratio = (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05);
    return ratio < (fontSize(el) >= LARGE_TEXT_PX ? 3 : 4.5);
  };

  const isCapitalLabel = (el: Element) => {
    const text = ownText(el);
    const upper =
      getComputedStyle(el).textTransform === "uppercase" ||
      (/[A-Z]{4}/.test(text) && text === text.toUpperCase());
    return (
      upper && fontSize(el) <= MAX_LABEL_PX && text.length < MAX_LABEL_LENGTH
    );
  };

  const texts = [...document.body.querySelectorAll("*")].filter((el) => {
    const box = el.getBoundingClientRect();
    return (
      ownText(el) &&
      box.width > 1 &&
      box.height > 1 &&
      getComputedStyle(el).visibility !== "hidden" &&
      !el.closest("svg, script, style, option")
    );
  });

  const found: string[] = [];

  const small = texts.filter((el) => fontSize(el) < MIN_TEXT_PX);
  if (small.length)
    found.push(`text under ${MIN_TEXT_PX} px: ${quoted(small)}`);

  const capitals = texts.filter(isCapitalLabel);
  if (capitals.length > 1)
    found.push(
      `small labels in capitals: ${quoted(capitals)}; write them as normal words or delete them`,
    );

  // A label with a number is a date or a count, which the heading does not say.
  const eyebrows = [...document.querySelectorAll("h1, h2, h3")]
    .map((heading) => heading.previousElementSibling)
    .filter((el) => el !== null)
    .filter(
      (el) =>
        texts.includes(el) &&
        fontSize(el) <= MAX_EYEBROW_PX &&
        ownText(el).length < MAX_LABEL_LENGTH &&
        !/\p{N}/u.test(ownText(el)) &&
        !el.matches("a, button, time"),
    );
  if (eyebrows.length)
    found.push(
      `a small label above a heading: ${quoted(eyebrows)}; delete it, the heading says it`,
    );

  // A lone dot or dash is an ornament, so only words and numbers count.
  // Decoration that lets clicks through is hidden from elementsFromPoint.
  const solid = document.createElement("style");
  solid.textContent = "* { pointer-events: auto !important; }";
  document.head.append(solid);
  const faint = texts.filter(
    (el) => /[\p{L}\p{N}]/u.test(ownText(el)) && isFaint(el),
  );
  solid.remove();
  scrollTo({ top: 0, behavior: "instant" });
  if (faint.length) found.push(`contrast too low: ${quoted(faint)}`);

  const emoji = document.body.innerText.match(
    /(?![©®™])\p{Extended_Pictographic}/gu,
  );
  if (emoji)
    found.push(
      `characters a phone shows as emoji: ${[...new Set(emoji)].join(" ")}; draw an SVG`,
    );

  const sideways = document.documentElement.scrollWidth - innerWidth;
  if (sideways > 1) found.push(`the page scrolls sideways by ${sideways} px`);

  const fields = [
    ...document.querySelectorAll<HTMLElement>("input, select, textarea"),
  ].filter((el) => el.offsetWidth > 1);
  if (
    innerWidth < PHONE_BELOW_PX &&
    fields.some((el) => fontSize(el) < MIN_FIELD_PX)
  )
    found.push(
      `a field under ${MIN_FIELD_PX} px, so an iPhone zooms in on focus`,
    );

  if (![...document.fonts].some((face) => face.status === "loaded"))
    found.push("no web font loaded: check the import and the family name");

  return found;
}

/** Runs in the page: quotes the copy around its em dashes. */
function findEmDashes(): string[] {
  const dashes = document.body.innerText.match(/.{0,20}\u2014.{0,20}/g);
  if (!dashes) return [];

  const quoted = dashes.slice(0, 4).map((dash) => `"${dash.trim()}"`);
  return [
    `em dash: ${quoted.join(", ")}; use a full stop, a comma, or "to" in a range`,
  ];
}

/**
 * Runs in the page: names tables whose last columns are out of sight, in a box
 * that scrolls sideways. A visitor to a site does not know they are there.
 */
function findCutTables(): string[] {
  const MIN_HIDDEN_PX = 8;

  const isCut = (table: Element) => {
    for (let at: Element | null = table; at; at = at.parentElement)
      if (/auto|scroll/.test(getComputedStyle(at).overflowX))
        return at.scrollWidth - at.clientWidth > MIN_HIDDEN_PX;
    return false;
  };
  const headings = (table: Element) =>
    [...table.querySelectorAll("th")]
      .map((cell) => cell.textContent!.trim())
      .filter(Boolean)
      .slice(0, 4)
      .join(", ");

  return [...document.querySelectorAll("table")]
    .filter(isCut)
    .map(
      (table) =>
        `a table cut off at the edge (${headings(table)}); stack each row on this width`,
    );
}

/** Runs in the page: names drawn buttons too short for a thumb. */
function findShortButtons(): string[] {
  const MIN_HEIGHT_PX = 40;

  const isDrawn = (el: Element) => {
    const { backgroundColor, backgroundImage, borderTopWidth, borderTopStyle } =
      getComputedStyle(el);
    const hasFill =
      backgroundImage !== "none" ||
      !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor);
    const hasEdge = parseFloat(borderTopWidth) > 0 && borderTopStyle !== "none";
    return hasFill || hasEdge;
  };
  const short = [
    ...document.querySelectorAll<HTMLElement>("button, [role=button], a"),
  ].filter((el) => {
    const { width, height } = el.getBoundingClientRect();
    return (
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      el.innerText?.trim() &&
      width > 1 &&
      height > 1 &&
      height < MIN_HEIGHT_PX &&
      getComputedStyle(el).display !== "inline" &&
      isDrawn(el)
    );
  });
  if (!short.length) return [];

  const named = short
    .slice(0, 4)
    .map(
      (el) =>
        `"${el.innerText.trim().slice(0, 32)}" (${Math.round(el.offsetHeight)} px)`,
    );
  return [
    `a button under ${MIN_HEIGHT_PX} px tall, hard to press with a thumb: ${named.join(", ")}`,
  ];
}

/** Runs in the page: how much of the first screen its largest picture covers. */
function mainPicturePercent(): number {
  const visibleArea = (el: Element) => {
    const box = el.getBoundingClientRect();
    const width = Math.min(box.right, innerWidth) - Math.max(box.left, 0);
    const height = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
    return Math.max(width, 0) * Math.max(height, 0);
  };
  const pictures = document.querySelectorAll(
    "svg, img, canvas, video, [role=img]",
  );
  const largest = Math.max(0, ...[...pictures].map(visibleArea));
  return Math.round((100 * largest) / (innerWidth * innerHeight));
}
