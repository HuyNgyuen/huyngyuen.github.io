import { test, expect, type Page } from "@playwright/test";

async function rowsDontOverlap(page: Page) {
  const boxes = await page.locator("figure.gitgraph .row").evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    }),
  );
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
  const fig = await page.locator("figure.gitgraph").evaluate((el) => el.getBoundingClientRect().bottom);
  expect(boxes.at(-1)!.bottom).toBeLessThanOrEqual(fig);
}

for (const width of [320, 375, 768, 1280]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });
    for (const route of ["/", "/about/"]) {
      test(`${route} graph rows do not overlap`, async ({ page }) => {
        await page.goto(route);
        await rowsDontOverlap(page);
      });
    }
  });
}

test("the graph has an accessible name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("figure", { name: /career timeline/i })).toHaveCount(1);
});
