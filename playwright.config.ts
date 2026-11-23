import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4321" },
  projects: [{ name: "default", testIgnore: /\.fixture\.spec\.ts$/ }],
  webServer: {
    command: "npx astro preview --port 4321 --ignore-lock",
    url: "http://localhost:4321",
    reuseExistingServer: !process.env.CI,
  },
});
