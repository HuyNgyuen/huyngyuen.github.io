// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://huyngyuen.github.io",
  // GitHub Pages serves folders at "/path/"; linking there directly avoids a redirect per click.
  trailingSlash: "always",
  integrations: [mdx(), sitemap()],
});
