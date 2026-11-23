#!/usr/bin/env node
// Renders public/og-default.png (1200×630) from the site's tokens and fonts.
// Run after changing the name, title or palette: `node scripts/make-og.mjs`.
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

// Inline the fonts as data URIs: a page set with setContent cannot load file:// URLs.
const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(new URL(`../node_modules/@fontsource/${pkg}/files/${file}`, import.meta.url)).toString("base64")}`;

const html = `<!doctype html><html><head><style>
@font-face { font-family: "Bricolage Grotesque"; font-weight: 800; src: url(${font("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff2")}); }
@font-face { font-family: "IBM Plex Sans"; font-weight: 400; src: url(${font("ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff2")}); }
@font-face { font-family: "IBM Plex Sans"; font-weight: 500; src: url(${font("ibm-plex-sans", "ibm-plex-sans-latin-500-normal.woff2")}); }
body { margin: 0; width: 1200px; height: 630px; background: #fbfcfd; color: #0e1b2c; font-family: "IBM Plex Sans"; display: grid; grid-template-columns: 1fr 360px; align-items: center; padding: 0 80px; box-sizing: border-box; }
h1 { font-family: "Bricolage Grotesque"; font-weight: 800; font-size: 92px; line-height: 1; margin: 0 0 24px; letter-spacing: -0.02em; }
p { font-size: 34px; margin: 0; color: #536173; }
.url { margin-top: 48px; font-size: 26px; font-weight: 500; color: #1f5fd1; }
.bar { position: absolute; left: 0; right: 0; bottom: 0; height: 14px; background: linear-gradient(90deg, #1f5fd1 0 60%, #e0821f 60% 80%, #2f9e6e 80%); }
</style></head><body>
<div><h1>Huy Nguyen</h1><p>Full-stack Developer<br/>TypeScript · Flutter · Ho Chi Minh City</p><p class="url">huyngyuen.github.io</p></div>
<svg width="300" height="420" viewBox="0 0 150 210">
  <line x1="24" y1="20" x2="24" y2="190" stroke="#1f5fd1" stroke-width="5" stroke-linecap="round"/>
  <path d="M24 50 C68 50 68 50 68 78 C68 106 68 106 24 106" fill="none" stroke="#e0821f" stroke-width="5"/>
  <path d="M24 112 C112 112 112 112 112 140 C112 168 112 168 24 168" fill="none" stroke="#2f9e6e" stroke-width="5"/>
  <circle cx="24" cy="20" r="9" fill="#1f5fd1"/><circle cx="68" cy="78" r="8" fill="#e0821f"/>
  <circle cx="112" cy="140" r="8" fill="#2f9e6e"/><circle cx="24" cy="190" r="10" fill="#fbfcfd" stroke="#1f5fd1" stroke-width="5"/>
</svg>
<div class="bar"></div>
</body></html>`;

const out = fileURLToPath(new URL("../public/og-default.png", import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out });
await browser.close();
console.log(`wrote ${out}`);
