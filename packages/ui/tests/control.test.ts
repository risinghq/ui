// The fields, boxes, choices, tabs and accordions, which stand on the browser's
// own controls in every framework.

import { fileURLToPath } from "node:url";

import type { Locator, Page } from "playwright";
import { expect, test } from "vitest";

import { eachFramework } from "./scenes.ts";

const TOKENS = fileURLToPath(
  new URL("../../theme/src/tokens.css", import.meta.url),
);

const said = (page: Page) => page.locator("output").textContent();

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

/** The texts that describe a control, as a screen reader hears them. */
const described = (control: Locator) =>
  control.evaluate((el) =>
    (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent),
  );

eachFramework("control", (open) => {
  test("a form sends what its named controls hold, and resets them", async () => {
    const page = await open("Sending");
    const send = page.getByRole("button", { name: "Send" });

    await page.getByRole("textbox", { name: "Email" }).fill("ada@rising.sh");
    await page.getByRole("textbox", { name: "Note" }).fill("Hello");
    await page.getByRole("checkbox", { name: "Terms" }).click();
    await page.getByRole("switch", { name: "News" }).click();
    const size = page.getByRole("radiogroup", { name: "Size" });
    await size.getByRole("radio", { name: "large" }).click();
    await page.getByRole("combobox", { name: "Team" }).selectOption("Web");
    await send.click();
    await page.getByRole("button", { name: "Reset" }).click();
    await send.click();

    await expect
      .poll(() => said(page))
      .toBe(
        "email=ada@rising.sh&note=Hello&news=on&size=large&team=web;email=a&note=b&terms=on&team=ops;",
      );
  });

  test("a text box keeps the rows it is given, then grows with its text", async () => {
    const page = await open("Sending");
    await page.addStyleTag({ path: TOKENS });
    const note = page.getByRole("textbox", { name: "Note" });
    const heightOf = async (lines: number) => {
      await note.fill("line\n".repeat(lines - 1));
      return (await note.boundingBox())!.height;
    };

    const given = await heightOf(1);
    expect(await heightOf(5)).toBe(given);
    expect(await heightOf(8)).toBeGreaterThan(given);
  });

  test("a control whose owner refuses the change goes back", async () => {
    const page = await open("Refusing");
    const checkbox = page.getByRole("checkbox", { name: "On" });
    const textbox = page.getByRole("textbox", { name: "Name" });
    const team = page.getByRole("combobox", { name: "Team" });
    const toggle = page.getByRole("button", { name: "Bold" });

    await checkbox.click();
    await page.getByText("grid").click();
    await textbox.press("End");
    await textbox.press("x");
    await team.selectOption("Web");
    await toggle.click();
    await page.getByRole("tab", { name: "Two" }).click();

    await expect.poll(() => said(page)).toBe("true,grid,Adax,web,true,Two,");
    expect(await team.inputValue()).toBe("ops");
    expect(await checkbox.isChecked()).toBe(false);
    expect(await page.getByRole("radio", { name: "list" }).isChecked()).toBe(
      true,
    );
    expect(await textbox.inputValue()).toBe("Ada");
    expect(await toggle.getAttribute("aria-pressed")).toBe("false");
    expect(await page.getByRole("tabpanel").textContent()).toBe("One panel");
  });

  test("controls show what their owner sets", async () => {
    const page = await open("Setting");
    const all = page.getByRole("checkbox", { name: "All" });
    const isMixed = () =>
      all.evaluate((el) => (el as HTMLInputElement).indeterminate);
    expect(await isMixed()).toBe(true);
    const team = page.getByRole("combobox", { name: "Team" });
    const shown = () =>
      team.evaluate((el: HTMLSelectElement) => el.selectedOptions[0]?.text);
    expect(await shown()).toBe("Pick a team");

    await page.getByRole("button", { name: "Set" }).click();
    await page.getByText("Inside").waitFor();
    expect(await page.getByRole("textbox").inputValue()).toBe("Eva");
    expect(await all.isChecked()).toBe(true);
    expect(await isMixed()).toBe(false);
    expect(await shown()).toBe("Web");
    expect(await page.getByRole("radio", { name: "large" }).isChecked()).toBe(
      true,
    );
  });

  test("a select has an empty row only while nothing need be picked", async () => {
    const emptyRows = (page: Page) =>
      page.getByRole("combobox", { name: "Team" }).locator('[value=""]');

    expect(await emptyRows(await open("Sending")).count()).toBe(0);
    expect(await emptyRows(await open("Setting")).count()).toBe(1);
  });

  test("a refused form shows each field's message and focuses the first", async () => {
    const page = await open("Checking");
    const email = page.getByRole("textbox", { name: "Email" });

    await page.getByRole("button", { name: "Send" }).click();
    await page.getByText("Enter a city").waitFor();
    await page.getByText("A team is needed").waitFor();
    expect(await described(email)).toEqual(["Work address", "Enter an email"]);
    expect(await email.getAttribute("aria-invalid")).toBe("true");
    expect(await email.evaluate((el) => el === document.activeElement)).toBe(
      true,
    );

    await email.press("a");
    await expect
      .poll(() => described(email))
      .toEqual(["Work address", "Enter an email with an @"]);
    await email.fill("ada@rising.sh");
    await expect.poll(() => described(email)).toEqual(["Work address"]);
    expect(await email.getAttribute("aria-invalid")).toBeNull();
  });

  test("panels open by press and by what the browser finds", async () => {
    const page = await open("Opening");
    const first = page.getByRole("button", { name: "First" });
    const inside = page.getByRole("button", { name: "Inside" });
    const goTo = (id: string) =>
      page.evaluate((hash) => {
        location.hash = hash;
      }, id);

    expect(await inside.isVisible()).toBe(false);
    await first.click();
    await inside.waitFor();
    expect(await first.getAttribute("aria-expanded")).toBe("true");

    await goTo("deep");
    await expect.poll(() => said(page)).toBe("a;b;");
    await page.getByText("Deep").waitFor();
    await inside.waitFor({ state: "hidden" });

    await goTo("hidden");
    await page.getByText("Hidden").waitFor();
    expect(
      await page
        .getByRole("button", { name: "More" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  test("the arrow keys pick a tab, and move among toggles without a press", async () => {
    const page = await open("Moving");
    const { keyboard } = page;

    await keyboard.press("Tab");
    await keyboard.press("ArrowLeft");
    await expect.poll(() => focused(page)).toBe("Three");
    expect(
      await page.getByRole("tabpanel", { name: "Three" }).textContent(),
    ).toBe("Three panel");

    await keyboard.press("Tab");
    await keyboard.press("ArrowRight");
    await expect.poll(() => focused(page)).toBe("Code");
    expect(await said(page)).toBe("");
    await keyboard.press("Space");
    await expect.poll(() => said(page)).toBe("Code");
  });

  test("a panel stays while the stylesheet moves it out, and a pick back leaves one", async () => {
    const page = await open("Moving");
    await page.addStyleTag({
      content: `
        [data-slot="tabs-panel"] { transition: opacity 60s !important }
        [data-starting-style], [data-ending-style] { opacity: 0 !important }
      `,
    });
    const panels = page.locator("[data-slot=tabs-panel]");
    const gone = page.locator("[data-slot=tabs-panel][inert]");

    await page.getByRole("tab", { name: "Two" }).click();
    await expect.poll(() => panels.count()).toBe(2);
    expect(await gone.textContent()).toBe("One panel");

    await page.getByRole("tab", { name: "One" }).click();
    await page.getByRole("tabpanel", { name: "One" }).waitFor();
    await page.evaluate(() => {
      for (const motion of document.getAnimations()) motion.finish();
    });
    await expect.poll(() => panels.allTextContents()).toEqual(["One panel"]);
  });
});
