import { test, expect } from "@playwright/test";

const ROLE =
  "Worked in the defense group, exploring ways to make the model more robust, and contributed to the literature review and the write-up on adversarial attacks.";

const routes = ["/", "/projects/", "/projects/wallshare/", "/projects/dsa-starter/", "/research/", "/about/"];

for (const route of routes) {
  test(`${route} loads with one h1`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("home shows three featured projects", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("[data-test=project-card]");
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toContainText("WallShare");
});

test("projects page lists every project grouped by kind", async ({ page }) => {
  await page.goto("/projects/");
  await expect(page.locator("[data-test=project-card]")).toHaveCount(11);
  for (const h of ["Main projects", "Games", "Coursework"]) await expect(page.getByRole("heading", { level: 2, name: h })).toBeVisible();
});

test("a project without a cover gets a text cover", async ({ page }) => {
  await page.goto("/projects/dsa-starter/");
  await expect(page.locator("[data-test=text-cover]")).toBeVisible();
  await expect(page.locator('img[src=""]')).toHaveCount(0);
});

test("a project detail links to its repo", async ({ page }) => {
  await page.goto("/projects/wallshare/");
  await expect(page.locator('a[href="https://github.com/HuyNgyuen/WallShare"]')).toBeVisible();
});

test("research page states the facts exactly", async ({ page }) => {
  await page.goto("/research/");
  const body = page.locator("main");
  await expect(body).toContainText("Accepted for presentation at FJCAI 2026");
  await expect(body).toContainText(ROLE);
  await expect(page.locator("main strong", { hasText: "Nguyễn Đỗ Huy" })).toBeVisible();
  const pdf = page.locator('main a[href="/papers/improving-deep-learning-robustness-adversarial-image-attacks.pdf"]');
  await expect(pdf).toHaveCount(1);
  await expect(pdf).toContainText("Read the paper (PDF)");
  await expect(page.locator('a[href="https://fjcai.ctu.edu.vn/accepted-paper"]')).toBeVisible();
  for (const n of ["4.0%", "45.0%", "39.8%", "12.0%"]) await expect(body).toContainText(n);
});

test("no CV link while site.cvUrl is unset", async ({ page }) => {
  for (const route of ["/", "/about/"]) {
    await page.goto(route);
    await expect(page.getByRole("link", { name: /^CV$/ })).toHaveCount(0);
  }
});

test("404 page links home", async ({ page }) => {
  const res = await page.goto("/nope/");
  expect(res?.status()).toBe(404);
  await expect(page.locator('main a[href="/"]')).toBeVisible();
});

test.describe("phone width", () => {
  test.use({ viewport: { width: 375, height: 800 } });
  for (const route of ["/", "/projects/", "/about/", "/research/"]) {
    test(`${route} has no horizontal scroll`, async ({ page }) => {
      await page.goto(route);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(w).toBeLessThanOrEqual(375);
    });
  }
});

test("the paper PDF is served", async ({ request }) => {
  const res = await request.get("/papers/improving-deep-learning-robustness-adversarial-image-attacks.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});

test("Flutter, Dart and BLoC sit under Familiar with, not Daily drivers", async ({ page }) => {
  await page.goto("/about/");
  const tier = (name: string) => page.locator(".tier", { has: page.getByRole("heading", { name }) });
  for (const t of ["Flutter", "Dart", "BLoC"]) {
    await expect(tier("Familiar with").getByText(t, { exact: true })).toBeVisible();
    await expect(tier("Daily drivers").getByText(t, { exact: true })).toHaveCount(0);
  }
});

test("the home intro no longer leads with Flutter", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".lede")).not.toContainText("Flutter");
});
