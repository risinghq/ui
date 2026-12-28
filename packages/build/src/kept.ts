/** Compares a page with an earlier build of it, so a redesign loses nothing. */
import type { Browser } from "playwright";

type Contents = Record<"link" | "field" | "button", string[]>;

export async function findLost(
  browser: Browser,
  before: string,
  after: string,
): Promise<string[]> {
  const [had, has] = await Promise.all(
    [before, after].map((url) => readContents(browser, url)),
  );

  return (["link", "field", "button"] as const).flatMap((kind) => {
    const kept = new Set(has![kind]);
    const lost = had![kind].filter((name) => !kept.has(name));
    return lost.length
      ? [`${kind}s the earlier page had: ${lost.join(", ")}`]
      : [];
  });
}

async function readContents(browser: Browser, url: string): Promise<Contents> {
  const page = await browser.newPage();
  try {
    const response = await page.goto(url);
    if (!url.startsWith("file:") && !response?.ok())
      throw new Error(`${url} answered ${response?.status() ?? "nothing"}`);
    return await page.evaluate(listContents);
  } finally {
    await page.close();
  }
}

/** Runs in the page. */
function listContents(): Contents {
  const unique = (names: (string | null | undefined)[]) =>
    [
      ...new Set(names.map((name) => name?.trim()).filter((name) => !!name)),
    ] as string[];

  // Two builds have different origins, and a link inside a site has neither.
  const linkOf = (anchor: Element) =>
    anchor.getAttribute("href")!.replace(location.origin, "");
  const fieldOf = (field: Element) => {
    const { name, labels, placeholder, type } = field as HTMLInputElement;
    return type === "hidden"
      ? undefined
      : name || labels?.[0]?.textContent || field.ariaLabel || placeholder;
  };

  return {
    link: unique([...document.querySelectorAll("a[href]")].map(linkOf)),
    field: unique(
      [...document.querySelectorAll("input, select, textarea")].map(fieldOf),
    ),
    button: unique(
      [...document.querySelectorAll("button")].map(
        (button) => button.ariaLabel || button.textContent,
      ),
    ),
  };
}
