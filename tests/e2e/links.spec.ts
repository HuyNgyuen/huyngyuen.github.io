import { test, expect } from "@playwright/test";

const pages = ["/", "/projects/", "/projects/wallshare/", "/research/", "/about/", "/notes/", "/404.html"];

test("internal page links end with a slash, so GitHub Pages serves them without a redirect", async ({ page }) => {
  const bad: string[] = [];
  for (const route of pages) {
    await page.goto(route);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const h of hrefs) {
      const path = h.split("#")[0];
      if (!path || path.endsWith("/") || /\.[a-z0-9]+$/i.test(path)) continue;
      bad.push(`${route} → ${h}`);
    }
  }
  expect(bad).toEqual([]);
});

test("bold text uses a real IBM Plex Sans 600 face", async ({ page }) => {
  await page.goto("/research/");
  await page.evaluate(() => document.fonts.ready);
  const weight = await page.locator("main strong").first().evaluate((el) => getComputedStyle(el).fontWeight);
  expect(weight).toBe("600");
  const loaded = await page.evaluate(() =>
    [...document.fonts].some((f) => f.family.includes("IBM Plex Sans") && f.weight === "600" && f.status === "loaded"),
  );
  expect(loaded).toBe(true);
});
