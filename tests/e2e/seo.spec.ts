import { test, expect } from "@playwright/test";

test("home has absolute OG image, canonical and Person JSON-LD", async ({ page }) => {
  await page.goto("/");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toBe("https://huyngyuen.github.io/og-default.png");
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://huyngyuen.github.io/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@type"]).toBe("Person");
  expect(ld.sameAs).toContain("https://github.com/HuyNgyuen");
});

test("every page has a description and og:title", async ({ page }) => {
  for (const route of ["/projects/", "/research/", "/about/", "/notes/"]) {
    await page.goto(route);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Huy Nguyen/);
  }
});

test("sitemap, robots and OG image are served", async ({ request }) => {
  expect((await request.get("/sitemap-index.xml")).status()).toBe(200);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://huyngyuen.github.io/sitemap-index.xml");
  const img = await request.get("/og-default.png");
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toContain("image/png");
});
