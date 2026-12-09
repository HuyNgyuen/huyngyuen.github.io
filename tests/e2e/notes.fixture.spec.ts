import { test, expect } from "@playwright/test";

const TITLE = "Xin chào, đây là bài viết thử nghiệm";

test("a Vietnamese post renders with lang=vi and loaded fonts", async ({ page }) => {
  await page.goto("/notes/xin-chao/");
  await expect(page.locator('article[lang="vi"]')).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await expect(page.locator("h1")).toHaveText(TITLE);
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(
    (t) => document.fonts.check('800 40px "Bricolage Grotesque"', t) && document.fonts.check('400 17px "IBM Plex Sans"', t),
    TITLE,
  );
  expect(ok).toBe(true);
});

test("post shows reading time, language and tags", async ({ page }) => {
  await page.goto("/notes/xin-chao/");
  await expect(page.locator("main")).toContainText("1 min read");
  await expect(page.locator("[data-test=lang-badge]")).toHaveText("VI");
  await page.getByRole("link", { name: "kiểm-thử" }).click();
  await expect(page.locator("main")).toContainText(TITLE);
});

test("home lists the published note", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-test=notes-block]")).toContainText(TITLE);
});

test("RSS has one item", async ({ request }) => {
  const xml = await (await request.get("/rss.xml")).text();
  expect((xml.match(/<item>/g) ?? []).length).toBe(1);
});

test("RSS language follows the posts", async ({ request }) => {
  const xml = await (await request.get("/rss.xml")).text();
  expect(xml).toContain("<language>vi</language>");
});
