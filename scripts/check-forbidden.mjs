#!/usr/bin/env node
// Fails the build if published text contains a phone number, job-seeking copy,
// or any term listed in FORBIDDEN_TERMS (comma-separated, kept in a repo secret
// so internal names never appear in this public repo).
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const PHONE_CANDIDATE = /\+?\d[\d\s().-]{7,18}\d/g;
const VN_PHONE = /^(84)?0?[35789]\d{8}$/;
const HIRING = /open to work|hire me|available for freelance/gi;

/**
 * @param {{ path: string; text: string }[]} files
 * @param {string[]} extraTerms
 * @returns {{ path: string; match: string }[]}
 */
export function checkForbidden(files, extraTerms) {
  const hits = [];
  const terms = extraTerms.map((t) => t.trim()).filter(Boolean);
  for (const { path, text } of files) {
    for (const m of text.matchAll(PHONE_CANDIDATE)) {
      const raw = m[0];
      const digits = raw.replace(/\D/g, "");
      const looksLocal = raw.startsWith("+") || digits.startsWith("0") || digits.startsWith("84");
      if (looksLocal && VN_PHONE.test(digits)) hits.push({ path, match: raw });
    }
    for (const m of text.matchAll(HIRING)) hits.push({ path, match: m[0] });
    for (const t of terms) {
      const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const word = new RegExp(`(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`, "iu");
      if (word.test(text)) hits.push({ path, match: t });
    }
  }
  return hits;
}

const TEXT_EXT = new Set([".astro", ".ts", ".tsx", ".js", ".mjs", ".md", ".mdx", ".html", ".xml", ".txt", ".json", ".css", ".svg", ".yml", ".yaml"]);

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (TEXT_EXT.has(extname(p))) out.push({ path: p, text: readFileSync(p, "utf8") });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["src", "public", "dist"];
  const terms = (process.env.FORBIDDEN_TERMS ?? "").split(",");
  const files = dirs.flatMap((d) => walk(d));
  const hits = checkForbidden(files, terms);
  if (hits.length) {
    for (const h of hits) console.error(`forbidden: ${h.path}: ${h.match}`);
    process.exit(1);
  }
  console.log(`check-forbidden: ${files.length} files clean${terms.filter(Boolean).length ? `, ${terms.filter(Boolean).length} extra terms` : ""}`);
}
