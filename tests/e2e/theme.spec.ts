import { test, expect } from "@playwright/test";

const DARK_BG = "#0b1422";
const toggle = 'button[aria-label="Toggle colour theme"]';

const bg = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());

test("defaults to system theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await bg(page)).toBe(DARK_BG);
});

test("toggle switches and persists", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.click(toggle);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await bg(page)).toBe(DARK_BG);
});

test("works when localStorage throws", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error("blocked"); };
    Storage.prototype.getItem = () => { throw new Error("blocked"); };
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.click(toggle);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});

test("no flash of the wrong theme", async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.setItem("theme", "dark"); } catch {}
    document.addEventListener("DOMContentLoaded", () => {
      (window as any).__themeAtDCL = document.documentElement.dataset.theme;
    });
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await page.evaluate(() => (window as any).__themeAtDCL)).toBe("dark");
});

test("keeps the choice across pages when localStorage throws", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error("blocked"); };
    Storage.prototype.getItem = () => { throw new Error("blocked"); };
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.click(toggle);
  await page.goto("/about/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("aria-pressed reflects the dark theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator(toggle)).toHaveAttribute("aria-pressed", "false");
  await page.click(toggle);
  await expect(page.locator(toggle)).toHaveAttribute("aria-pressed", "true");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the inert toggle is hidden", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(toggle)).toBeHidden();
  });
});
