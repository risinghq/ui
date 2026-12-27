import { expect, test } from "vitest";

import { seen, useBrowser } from "./browser.ts";

const open = useBrowser();

test("a button that works takes no second press and keeps the focus", async () => {
  const page = await open(() => {
    const { h, show, Button } = window.kit;
    let finish = () => {};
    const save = () => {
      window.seen.push("saved");
      return new Promise<void>((resolve) => (finish = resolve));
    };
    addEventListener("finish", () => finish());
    show(() =>
      h(
        "form",
        {
          onSubmit: (event: Event) => {
            event.preventDefault();
            window.seen.push("sent");
          },
        },
        h(Button, { type: "submit", onClick: save }, () => "Save"),
      ),
    );
  });
  const button = page.getByRole("button");

  await button.press("Enter");
  await button.press("Enter");
  expect(await seen(page)).toEqual(["saved", "sent"]);
  expect(await button.getAttribute("aria-busy")).toBe("true");
  expect(await button.evaluate((el) => el === document.activeElement)).toBe(
    true,
  );

  await page.evaluate(() => dispatchEvent(new Event("finish")));
  await expect.poll(() => button.getAttribute("aria-busy")).toBeNull();
  await button.press("Enter");
  expect(await seen(page)).toEqual(["saved", "sent", "saved", "sent"]);
});

test("a press that fails frees the button and reaches the app's error handler", async () => {
  const page = await open(() => {
    const { h, show, Button } = window.kit;
    const app = show(() =>
      h(
        Button,
        { onClick: () => Promise.reject(new Error("offline")) },
        () => "Save",
      ),
    );
    app.config.errorHandler = (error) =>
      window.seen.push((error as Error).message);
  });

  await page.getByRole("button").click();
  await expect.poll(() => seen(page)).toEqual(["offline"]);
  expect(await page.getByRole("button").getAttribute("aria-busy")).toBeNull();
});

test("a disabled button that stays focusable does nothing", async () => {
  const page = await open(() => {
    const { h, show, Button } = window.kit;
    show(() =>
      h(
        Button,
        {
          disabled: true,
          focusableWhenDisabled: true,
          onClick: () => window.seen.push("pressed"),
        },
        () => "Send",
      ),
    );
  });

  await page.keyboard.press("Tab");
  const button = page.getByRole("button", { disabled: true });
  expect(await button.evaluate((el) => el === document.activeElement)).toBe(
    true,
  );
  await page.keyboard.press("Enter");
  expect(await seen(page)).toEqual([]);
});
