import { test, expect } from "@playwright/test";

test("posts carry BlogPosting JSON-LD and article OG type", async ({ page }) => {
  await page.goto("/notes/xin-chao/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@type"]).toBe("BlogPosting");
  expect(ld.inLanguage).toBe("vi");
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
});
