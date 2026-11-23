#!/usr/bin/env node
// Fails when the home page ships more than BUDGET_KB of gzipped JavaScript
// (external <script src> files plus inline scripts).
import { readFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const BUDGET_KB = 50;
const dist = process.argv[2] ?? "dist";
const html = readFileSync(join(dist, "index.html"), "utf8");

let bytes = 0;
const parts = [];
for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  const attrs = m[1];
  if (/type="application\/(ld\+)?json"/.test(attrs)) continue;
  const src = attrs.match(/src="([^"]+)"/)?.[1];
  const code = src ? (existsSync(join(dist, src)) ? readFileSync(join(dist, src)) : Buffer.alloc(0)) : Buffer.from(m[2]);
  const gz = gzipSync(code).length;
  bytes += gz;
  parts.push(`${src ?? "inline"}: ${(gz / 1024).toFixed(1)} KB`);
}
const kb = bytes / 1024;
console.log(`home JS (gzip): ${kb.toFixed(1)} KB / ${BUDGET_KB} KB\n  ${parts.join("\n  ")}`);
if (kb > BUDGET_KB) process.exit(1);
