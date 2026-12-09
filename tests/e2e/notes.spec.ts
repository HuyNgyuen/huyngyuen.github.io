import { test, expect } from "@playwright/test";

test("notes page shows the empty state when nothing is published", async ({ page }) => {
  await page.goto("/notes/");
  await expect(page.locator("main")).toContainText(/No notes yet/);
  await expect(page.locator('main a[href="/rss.xml"]').first()).toBeVisible();
});

test("home hides the notes block when nothing is published", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-test=notes-block]")).toHaveCount(0);
});

test("RSS is valid XML with no items", async ({ page, request }) => {
  const res = await request.get("/rss.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  await page.goto("/");
  const result = await page.evaluate((x) => {
    const doc = new DOMParser().parseFromString(x, "application/xml");
    return { error: doc.querySelector("parsererror") !== null, items: doc.querySelectorAll("item").length };
  }, xml);
  expect(result).toEqual({ error: false, items: 0 });
});

test("drafts are not built", async ({ request }) => {
  expect((await request.get("/notes/fgsm-vs-pgd/")).status()).toBe(404);
});
