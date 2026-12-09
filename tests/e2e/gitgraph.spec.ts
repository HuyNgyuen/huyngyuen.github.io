import { test, expect } from "@playwright/test";

const compactLabels = ["Saigon University", "FPT IS internships", "FJCAI 2026 paper", "ATHL Solutions"];

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the compact graph is fully visible", async ({ page }) => {
    await page.goto("/");
    const graph = page.locator("figure.gitgraph .labels");
    for (const label of compactLabels) await expect(graph.getByText(label, { exact: true })).toBeVisible();
  });
});

test("reduced motion leaves the graph static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const names = await page.locator("figure.gitgraph .edge").evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).animationName),
  );
  expect(names.length).toBeGreaterThan(0);
  expect(new Set(names)).toEqual(new Set(["none"]));
});

test("the full graph has a screen-reader list of every milestone", async ({ page }) => {
  await page.goto("/about/");
  await expect(page.locator("#journey ol.visually-hidden li")).toHaveCount(5);
});
