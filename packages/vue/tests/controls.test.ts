import type { Page } from "playwright";
import { expect, test } from "vitest";

import { seen, useBrowser } from "./browser.ts";

const open = useBrowser();

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

test("a form sends what its named controls hold, and resets them", async () => {
  const page = await open(() => {
    const { h, show, ...kit } = window.kit;
    const options = ["list", "grid"];
    const record = (event: Event) => {
      const form = event.currentTarget as HTMLFormElement;
      event.preventDefault();
      window.seen.push(Object.fromEntries(new FormData(form) as never));
    };
    show(() =>
      h("form", { onSubmit: record }, [
        h(kit.TextField, { label: "Email", name: "email", defaultValue: "a" }),
        h(kit.TextareaField, {
          label: "Note",
          name: "note",
          defaultValue: "b",
        }),
        h(kit.Checkbox, { name: "terms", defaultChecked: true }, () => "Terms"),
        h(kit.Switch, { name: "news" }, () => "News"),
        h(kit.RadioGroup, { label: "Size", name: "size", options }),
        h(kit.SegmentedControl, {
          label: "View",
          options,
          defaultValue: "list",
        }),
        h("button", "Send"),
        h("button", { type: "reset" }, "Reset"),
      ]),
    );
  });
  const send = page.getByRole("button", { name: "Send" });

  await page.getByRole("textbox", { name: "Email" }).fill("ada@example.com");
  await page.getByRole("textbox", { name: "Note" }).fill("Hello");
  await page.getByRole("checkbox", { name: "Terms" }).click();
  await page.getByRole("switch", { name: "News" }).click();
  const size = page.getByRole("radiogroup", { name: "Size" });
  await size.getByRole("radio", { name: "grid" }).click();
  await send.click();
  await page.getByRole("button", { name: "Reset" }).click();
  await send.click();

  expect(await seen(page)).toEqual([
    { email: "ada@example.com", note: "Hello", news: "on", size: "grid" },
    { email: "a", note: "b", terms: "on" },
  ]);
});

test("a control whose owner refuses the change goes back", async () => {
  const page = await open(() => {
    const { h, show, ...kit } = window.kit;
    const record = (next: unknown) => void window.seen.push(next);
    show(() => [
      h(kit.Checkbox, { checked: false, onCheckedChange: record }, () => "On"),
      h(kit.SegmentedControl, {
        label: "View",
        options: ["list", "grid"],
        value: "list",
        onValueChange: record,
      }),
      h(kit.TextField, { label: "Name", value: "Ada", onValueChange: record }),
      h(kit.Toggle, { pressed: false, onPressedChange: record }, () => "Bold"),
    ]);
  });
  const checkbox = page.getByRole("checkbox", { name: "On" });
  const textbox = page.getByRole("textbox", { name: "Name" });
  const toggle = page.getByRole("button", { name: "Bold" });

  await checkbox.click();
  await page.getByText("grid").click();
  await textbox.press("End");
  await textbox.press("x");
  await toggle.click();

  expect(await seen(page)).toEqual([true, "grid", "Adax", true]);
  expect(await checkbox.isChecked()).toBe(false);
  expect(await page.getByRole("radio", { name: "list" }).isChecked()).toBe(
    true,
  );
  expect(await textbox.inputValue()).toBe("Ada");
  expect(await toggle.getAttribute("aria-pressed")).toBe("false");
});

test("v-model reaches a part that holds its value and one that hands it on", async () => {
  const page = await open(() => {
    const { h, ref, show, ...kit } = window.kit;
    const line = ref("Hel");
    const day = ref<string | null>("2026-03-14");

    show(() => [
      h(kit.Composer, {
        label: "Message",
        onSend: (text: string) => window.seen.push(text),
        modelValue: line.value,
        "onUpdate:modelValue": (next: string) => (line.value = next),
      }),
      h(kit.DateField, {
        label: "Day",
        name: "day",
        modelValue: day.value,
        "onUpdate:modelValue": (next: string | null) => {
          day.value = next;
          window.seen.push(next);
        },
      }),
      h("button", { onClick: () => (day.value = null) }, "Clear"),
    ]);
  });
  const message = page.getByRole("textbox", { name: "Message" });
  const day = page.locator('input[name="day"]');

  await message.press("End");
  await message.pressSequentially("lo");
  await message.press("Enter");
  expect(await seen(page)).toEqual(["Hello"]);

  expect(await day.inputValue()).toBe("2026-03-14");
  await page.getByRole("button", { name: "Clear" }).click();
  expect(await day.inputValue()).toBe("");
});

test("a refused form shows each field's message and focuses the first", async () => {
  const page = await open(() => {
    const { h, show, ...kit } = window.kit;
    const messages = {
      valueMissing: "Enter an email",
      typeMismatch: "Enter an email with an @",
    };
    show(() =>
      h("form", [
        h(kit.TextField, {
          label: "Name",
          required: true,
          defaultValue: "Ada",
        }),
        h(kit.TextField, {
          label: "Email",
          type: "email",
          required: true,
          description: "Work address",
          messages,
        }),
        h(kit.TextField, {
          label: "City",
          required: true,
          messages: { valueMissing: "Enter a city" },
        }),
        h("button", "Send"),
      ]),
    );
  });
  const email = page.getByRole("textbox", { name: "Email" });
  /** The texts that describe the email, as a screen reader hears them. */
  const described = () =>
    email.evaluate((el) =>
      (el.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent),
    );

  await page.getByRole("button", { name: "Send" }).click();
  expect(await page.getByText("Enter a city").isVisible()).toBe(true);
  expect(await described()).toEqual(["Work address", "Enter an email"]);
  expect(await email.getAttribute("aria-invalid")).toBe("true");
  expect(await email.evaluate((el) => el === document.activeElement)).toBe(
    true,
  );

  await email.press("a");
  expect(await described()).toEqual([
    "Work address",
    "Enter an email with an @",
  ]);
  await email.fill("ada@example.com");
  expect(await described()).toEqual(["Work address"]);
  expect(await email.getAttribute("aria-invalid")).toBeNull();
});

test("a password shown on request is hidden again when its form is sent", async () => {
  const page = await open(() => {
    const { h, show, PasswordField } = window.kit;
    show(() =>
      h("form", { onSubmit: (event: Event) => event.preventDefault() }, [
        h(PasswordField, { label: "Password" }),
        h("button", "Send"),
      ]),
    );
  });
  const password = page.getByLabel("Password", { exact: true });
  const type = () => password.getAttribute("type");

  await password.fill("secret");
  await page.getByRole("button", { name: "Show password" }).click();
  expect(await type()).toBe("text");
  await password.press("Enter");
  await expect.poll(type).toBe("password");
});

test("an accordion opens by press and by what the browser finds", async () => {
  const page = await open(() => {
    const { h, show, Accordion } = window.kit;
    const items = [
      { value: "a", title: "First", content: h("button", "Inside") },
      { value: "b", title: "Second", content: h("p", { id: "deep" }, "Deep") },
    ];
    show(() =>
      h(Accordion, {
        items,
        onValueChange: (value: string[]) => window.seen.push(value),
      }),
    );
  });
  const first = page.getByRole("button", { name: "First" });
  const inside = page.getByRole("button", { name: "Inside" });

  expect(await inside.isVisible()).toBe(false);
  await first.click();
  await inside.waitFor();
  expect(await first.getAttribute("aria-expanded")).toBe("true");

  await page.evaluate(() => {
    location.hash = "deep";
  });
  await expect.poll(() => seen(page)).toEqual([["a"], ["b"]]);
  await page.getByText("Deep").waitFor();
  await inside.waitFor({ state: "hidden" });
});

test("the arrow keys pick a tab, and move among toggles without a press", async () => {
  const page = await open(() => {
    const { h, show, Tabs, ToggleGroup } = window.kit;
    const tabs = ["One", "Two", "Three"].map((label) => ({
      value: label,
      label,
      content: `${label} panel`,
    }));
    const marks = ["Bold", "Italic", "Code"].map((label) => ({
      value: label,
      label,
      disabled: label === "Italic",
    }));
    show(() => [
      h(Tabs, { label: "Parts", items: tabs }),
      h(ToggleGroup, {
        label: "Marks",
        items: marks,
        onValueChange: (value: string[]) => window.seen.push(value),
      }),
    ]);
  });
  const { keyboard } = page;

  await keyboard.press("Tab");
  await keyboard.press("ArrowLeft");
  expect(await focused(page)).toBe("Three");
  expect(
    await page.getByRole("tabpanel", { name: "Three" }).textContent(),
  ).toBe("Three panel");

  await keyboard.press("Tab");
  await keyboard.press("ArrowRight");
  expect(await focused(page)).toBe("Code");
  expect(await seen(page)).toEqual([]);
  await keyboard.press("Space");
  expect(await seen(page)).toEqual([["Code"]]);
});

test("a panel stays while the stylesheet moves it out, and a pick back leaves one", async () => {
  const page = await open(() => {
    const { h, show, Tabs } = window.kit;
    const items = ["One", "Two"].map((label) => ({
      value: label,
      label,
      content: `${label} panel`,
    }));
    show(() => h(Tabs, { label: "Parts", items }));
  });
  await page.addStyleTag({
    content: `
      [data-slot="tabs-panel"] { transition: opacity 60s }
      [data-starting-style], [data-ending-style] { opacity: 0 }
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
