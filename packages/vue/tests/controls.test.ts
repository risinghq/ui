import { expect, test } from "vitest";

import { seen, useBrowser } from "./browser.ts";

const open = useBrowser();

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
