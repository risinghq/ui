import type { Page } from "playwright";
import { expect, test } from "vitest";

import { seen, useBrowser } from "./browser.ts";

const open = useBrowser();

const focused = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

const dialogScene = () => {
  const { h, show, Dialog, DialogClose } = window.kit;
  show(() =>
    h(
      Dialog,
      {
        trigger: "Edit",
        title: "Edit the name",
        actions: h(DialogClose, () => "Cancel"),
        onOpenChange: (isOpen: boolean) => window.seen.push(isOpen),
      },
      () => h("input", { "aria-label": "Name" }),
    ),
  );
};

test.each([
  ["Escape", (page: Page) => page.keyboard.press("Escape")],
  ["a press outside", (page: Page) => page.mouse.click(5, 5)],
  [
    "a close button",
    (page: Page) => page.getByRole("button", { name: "Cancel" }).click(),
  ],
])("%s closes a dialog and gives the focus back", async (_, leave) => {
  const page = await open(dialogScene);
  await page.getByRole("button", { name: "Edit" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit the name" });
  await dialog.waitFor();
  expect(
    await page.evaluate(() => document.documentElement.style.overflow),
  ).toBe("hidden");

  await leave(page);
  await dialog.waitFor({ state: "detached" });
  expect(await focused(page)).toBe("Edit");
  expect(await seen(page)).toEqual([true, false]);
  expect(
    await page.evaluate(() => document.documentElement.style.overflow),
  ).toBe("");
});

test("text selected out of a dialog does not close it", async () => {
  const page = await open(dialogScene);
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("textbox").hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  expect(await seen(page)).toEqual([true]);
});

test("a dialog whose owner refuses to close stays open", async () => {
  const page = await open(() => {
    const { h, show, Dialog } = window.kit;
    show(() =>
      h(Dialog, {
        open: true,
        title: "Unsaved",
        onOpenChange: (isOpen: boolean) => window.seen.push(isOpen),
      }),
    );
  });

  await page.keyboard.press("Escape");
  await expect.poll(() => seen(page)).toEqual([false]);
  expect(await page.getByRole("dialog").isVisible()).toBe(true);
});

test("a finger throws a drawer over its edge, and a short drag does not", async () => {
  const page = await open(
    () => {
      const { h, show, Drawer } = window.kit;
      show(() =>
        h(
          Drawer,
          { trigger: "Filter", title: "Filter", style: "height: 300px" },
          () => "Body",
        ),
      );
    },
    { hasTouch: true },
  );
  const client = await page.context().newCDPSession(page);
  const touch = (type: string, y?: number) =>
    client.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: y === undefined ? [] : [{ x: 640, y }],
    });
  const drag = async (distance: number) => {
    await drawer.evaluate((el) =>
      Promise.all(el.getAnimations().map(({ finished }) => finished)),
    );
    const box = (await drawer.boundingBox())!;
    const from = box.y + 150;
    await touch("touchStart", from);
    await Promise.all(
      [0.25, 0.5, 0.75, 1].map((part) =>
        touch("touchMove", from + distance * part),
      ),
    );
    // A finger that rests first is not a flick.
    await page.waitForTimeout(120);
    await touch("touchEnd");
  };

  await page.getByRole("button", { name: "Filter" }).click();
  const drawer = page.getByRole("dialog", { name: "Filter" });
  await drawer.waitFor();

  await drag(40);
  expect(await drawer.isVisible()).toBe(true);
  expect(await drawer.getAttribute("data-swiping")).toBeNull();
  await drag(200);
  await drawer.waitFor({ state: "detached" });
});

test("a second finger neither moves nor drops the drawer the first one holds", async () => {
  const page = await open(
    () => {
      const { h, show, Drawer } = window.kit;
      show(() =>
        h(
          Drawer,
          { trigger: "Filter", title: "Filter", style: "height: 300px" },
          () => "Body",
        ),
      );
    },
    { hasTouch: true },
  );
  const client = await page.context().newCDPSession(page);
  /** Each finger by its height. `touchEnd` lifts the ones it names. */
  const touch = (type: string, fingers: { first?: number; second?: number }) =>
    client.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: Object.entries(fingers).map(([finger, y]) =>
        finger === "first" ? { id: 1, x: 600, y } : { id: 2, x: 680, y },
      ),
    });
  const swiped = () =>
    drawer.evaluate((el) => el.style.getPropertyValue("--swiped"));

  await page.getByRole("button", { name: "Filter" }).click();
  const drawer = page.getByRole("dialog", { name: "Filter" });
  await drawer.waitFor();
  await drawer.evaluate((el) =>
    Promise.all(el.getAnimations().map(({ finished }) => finished)),
  );
  const { y } = (await drawer.boundingBox())!;

  await touch("touchStart", { first: y + 50 });
  await touch("touchMove", { first: y + 80 });
  await expect.poll(swiped).not.toBe("");
  const byFirst = await swiped();

  await touch("touchStart", { first: y + 80, second: y + 150 });
  await touch("touchMove", { first: y + 80, second: y + 290 });
  await touch("touchEnd", { second: y + 290 });
  expect(await swiped()).toBe(byFirst);

  await touch("touchMove", { first: y + 100 });
  await expect
    .poll(async () => Number(await swiped()))
    .toBeGreaterThan(Number(byFirst));
});

test("a popover closes when the focus leaves it", async () => {
  const page = await open(() => {
    const { h, show, Popover } = window.kit;
    show(() => [
      h(Popover, { trigger: "Share", title: "Share" }, () =>
        h("input", { "aria-label": "Link" }),
      ),
      h("button", null, "Next"),
    ]);
  });
  const popover = page.getByRole("dialog", { name: "Share" });

  await page.getByRole("button", { name: "Share" }).press("Enter");
  await popover.waitFor();
  await page.keyboard.press("Tab");
  expect(await popover.isVisible()).toBe(true);
  await page.keyboard.press("Tab");
  await popover.waitFor({ state: "hidden" });
  expect(await focused(page)).toBe("Next");
});

test("a popover whose owner refuses to open stays closed", async () => {
  const page = await open(() => {
    const { h, show, Popover } = window.kit;
    show(() =>
      h(Popover, {
        trigger: "Share",
        open: false,
        onOpenChange: (isOpen: boolean) => window.seen.push(isOpen),
      }),
    );
  });

  await page.getByRole("button", { name: "Share" }).click();
  await expect.poll(async () => (await seen(page))[0]).toBe(true);
  await expect.poll(() => page.locator(":popover-open").count()).toBe(0);
});

test("a tooltip shows on keyboard focus, and Escape leaves the dialog around it open", async () => {
  const page = await open(() => {
    const { h, show, Dialog, Tooltip } = window.kit;
    show(() =>
      h(Dialog, { trigger: "Edit", title: "Edit" }, () =>
        h(Tooltip, { content: "Two minutes ago" }, () => "Saved"),
      ),
    );
  });

  await page.getByRole("button", { name: "Edit" }).press("Enter");
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  const tooltip = page.getByRole("tooltip");
  await tooltip.waitFor();
  await page.keyboard.press("Escape");
  await tooltip.waitFor({ state: "hidden" });
  expect(await page.getByRole("dialog").isVisible()).toBe(true);
});

test("a toast can be pressed while a dialog is open, and its action holds it", async () => {
  const page = await open(() => {
    const { h, show, Dialog, Toaster, toast } = window.kit;
    show(() => [h(Dialog, { trigger: "Edit", title: "Edit" }), h(Toaster)]);
    toast("Removed", {
      action: {
        label: "Undo",
        onAction: () =>
          new Promise<void>((resolve) =>
            addEventListener("undone", () => resolve()),
          ),
      },
    });
  });
  const undo = page.getByRole("button", { name: "Undo" });

  await page.getByRole("button", { name: "Edit" }).click();
  await undo.click();
  expect(await undo.getAttribute("aria-busy")).toBe("true");
  await page.evaluate(() => dispatchEvent(new Event("undone")));
  await undo.waitFor({ state: "detached" });
  expect(await page.getByRole("dialog").isVisible()).toBe(true);
});

test("a toast action with an address is a link, and following it ends the toast", async () => {
  const page = await open(() => {
    const { h, show, Toaster, toast } = window.kit;
    show(() => h(Toaster));
    toast.error("Sign in to save", {
      action: { label: "Sign in", href: "#sign-in" },
    });
  });

  await page.getByRole("link", { name: "Sign in" }).click();

  expect(new URL(page.url()).hash).toBe("#sign-in");
  await page.locator('[data-slot="toast"]').waitFor({ state: "detached" });
});

test("a toast with the id of one on screen takes its place", async () => {
  const page = await open(() => {
    const { h, show, Toaster, toast } = window.kit;
    show(() => h(Toaster));
    toast.loading("Sending", { id: "mail" });
    toast.error("Could not send", { id: "mail" });
  });

  const toasts = page.locator('[data-slot="toast"]');
  expect(await toasts.count()).toBe(1);
  expect(await toasts.textContent()).toBe("Could not send");
  await expect
    .poll(() => page.getByRole("alert").textContent())
    .toBe("Could not send");
});

test("a toast leaves when its time is up, not while the pointer is on it", async () => {
  const page = await open(() => {
    const { h, show, Toaster } = window.kit;
    show(() => h(Toaster));
  });
  await page.clock.install();
  await page.evaluate(() => void window.kit.toast("Saved"));
  const toast = page.locator('[data-slot="toast"]');

  await toast.hover();
  await page.clock.runFor(20_000);
  expect(await toast.count()).toBe(1);
  await page.mouse.move(5, 5);
  await page.clock.runFor(5_100);
  await toast.waitFor({ state: "detached" });
});

test("the shortcut opens the search, except in a field", async () => {
  const page = await open(() => {
    const { h, show, Search } = window.kit;
    show(() => [
      h("input", { "aria-label": "Name" }),
      h(Search, { items: [{ value: "/a", label: "Alpha" }] } as never),
    ]);
  });

  await page.getByLabel("Name").press("/");
  expect(await page.getByRole("dialog").count()).toBe(0);
  await page.getByLabel("Name").evaluate((el) => (el as HTMLElement).blur());
  await page.keyboard.press("/");
  await page.getByRole("dialog").waitFor();
});
