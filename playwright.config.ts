import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  reporter: [["list"]],
  projects: [
    { name: "default", testIgnore: /\.fixture\.spec\.ts$/, use: { baseURL: "http://localhost:4321" } },
    { name: "with-fixture", testMatch: /\.fixture\.spec\.ts$/, use: { baseURL: "http://localhost:4322" } },
  ],
  webServer: [
    {
      command: "npx astro preview --port 4321 --ignore-lock",
      url: "http://localhost:4321",
      reuseExistingServer: !process.env.CI,
    },
    {
      // Separate build that includes tests/fixtures/notes (see src/content.config.ts).
      command: "NOTES_FIXTURES=1 npx astro build --outDir dist-fixture && npx astro preview --port 4322 --ignore-lock --outDir dist-fixture",
      url: "http://localhost:4322",
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
