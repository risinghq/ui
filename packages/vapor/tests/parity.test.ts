// One scene runs on the Vue parts and on their Vapor builds. What a person
// sees and what a screen reader hears must be the same.

import { fileURLToPath } from "node:url";

import vue from "@vitejs/plugin-vue";
import type { Page } from "playwright";
import type { InlineConfig } from "vite";
import { expect, describe, test } from "vitest";
import * as vaporCompiler from "vue-vapor/compiler-sfc";

import { vueFromSolid } from "../../../scripts/vue-from-solid/vite.ts";
import { seen, useBrowser } from "../../vue/tests/browser.ts";

const path = (from: string) => fileURLToPath(new URL(from, import.meta.url));

const onVue: InlineConfig = {
  plugins: [vueFromSolid(), vue()],
  resolve: { alias: { "#parts": path("../../vue/src") } },
};
const onVapor: InlineConfig = {
  plugins: [
    vue({ compiler: vaporCompiler as never, features: { vapor: true } }),
  ],
  resolve: {
    alias: [
      { find: "#parts", replacement: path("../src") },
      { find: /^vue$/, replacement: "vue-vapor" },
    ],
  },
};

const start = () => (window.kit as unknown as { start(): void }).start();
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

/** The page as markup, without what Vue and Vapor may name in their own way. */
const markup = (page: Page) =>
  page.locator("#app").evaluate((app) => {
    const ids = new Map<string, string>();
    const plain = (value: string) =>
      value.replaceAll(/\bv-[\w-]*?\d+(?=-|\b)/g, (id) => {
        if (!ids.has(id)) ids.set(id, `id${ids.size}`);
        return ids.get(id)!;
      });

    const lines = (element: Element): string[] => [
      `${element.localName} ${[...element.attributes]
        .filter(({ name }) => name !== "data-v-app")
        .map(({ name, value }) => `${name}=${plain(value)}`)
        .toSorted()
        .join(" ")}`,
      ...[...element.childNodes].flatMap((node) => {
        if (node instanceof Element)
          return lines(node).map((line) => `  ${line}`);
        return node instanceof Text && node.data.trim()
          ? [`  "${node.data.trim()}"`]
          : [];
      }),
    ];
    return [...app.children].flatMap(lines).join("\n");
  });

/** Brings out the errors and the window, which the first look does not have. */
async function showEverything(page: Page) {
  await button(page, "Refuse").click();
  await button(page, "Send").click();
  await button(page, "Open").click();
  await page.getByRole("dialog", { name: "Edit the film" }).waitFor();
}

const onVuePage = useBrowser("../../vapor/tests/vue-scene.ts", onVue);
const onVaporPage = useBrowser("../../vapor/tests/vapor-scene.ts", onVapor);

test("the Vapor parts write the markup of the Vue parts", async () => {
  const [vuePage, vaporPage] = await Promise.all([
    onVuePage(start),
    onVaporPage(start),
  ]);
  expect(await markup(vaporPage)).toBe(await markup(vuePage));

  await Promise.all([vuePage, vaporPage].map(showEverything));
  expect(await markup(vaporPage)).toBe(await markup(vuePage));
});

describe.each([
  ["Vue", onVuePage],
  ["Vapor", onVaporPage],
])("on %s", (_, open) => {
  test("a button takes no second press while it works, and keeps the focus", async () => {
    const page = await open(start);
    const save = button(page, "Save");
    await save.press("Enter");
    await save.press("Enter");
    expect(await seen(page)).toEqual(["saved"]);
    expect(await save.getAttribute("aria-busy")).toBe("true");

    await page.evaluate(() => dispatchEvent(new Event("finish")));
    await expect.poll(() => save.getAttribute("aria-busy")).toBeNull();
    expect(await save.evaluate((it) => it === document.activeElement)).toBe(
      true,
    );
  });

  test("a disabled button takes no press, also while it can be focused", async () => {
    const page = await open(start);
    await button(page, "Resting").press("Enter");
    await button(page, "Off").dispatchEvent("click");
    expect(await seen(page)).toEqual([]);
  });

  test("a field says what is wrong until it is put right", async () => {
    const page = await open(start);
    const email = page.getByRole("textbox", { name: "Email" });
    await button(page, "Send").click();
    expect(await email.getAttribute("aria-invalid")).toBe("true");
    await page.getByText("Write an email").waitFor();

    await email.fill("ada@example.com");
    await expect.poll(() => email.getAttribute("aria-invalid")).toBeNull();
    await button(page, "Send").click();
    expect(await seen(page)).toEqual(["sent"]);
  });

  test("an input writes to its model", async () => {
    const page = await open(start);
    await page.getByRole("textbox", { name: "Name" }).fill("Grace");
    await expect.poll(() => page.locator("output").innerText()).toBe("Grace");
  });

  test("a dialog gives the focus back, and one its owner holds stays", async () => {
    const page = await open(start);
    const dialog = page.getByRole("dialog", { name: "Edit the film" });
    await button(page, "Open").click();
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    expect(
      await button(page, "Open").evaluate(
        (it) => it === document.activeElement,
      ),
    ).toBe(true);

    const held = page.getByRole("dialog", { name: "Held" });
    await held.getByRole("button", { name: "Close" }).click();
    await expect.poll(() => seen(page)).toEqual([["asked", false]]);
    expect(await held.isVisible()).toBe(true);
    await button(page, "Let go").click();
    await held.waitFor({ state: "detached" });
  });
});
