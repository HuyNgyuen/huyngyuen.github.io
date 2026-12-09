#!/usr/bin/env node
// Fails the build if published text contains a phone number, job-seeking copy,
// or any term listed in FORBIDDEN_TERMS (comma-separated, kept in a repo secret
// so internal names never appear in this public repo).
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const PHONE_CANDIDATE = /\+?\d[\d\s().-]{7,18}\d/g;
const VN_PHONE = /^(84)?0?[35789]\d{8}$/;
const ROLE = "(?:job|role|position|opportunit\\w*)";
const HIRING = new RegExp(
  [
    "#?open\\s*(?:to|for)\\s*work",
    "hire me",
    "available for (?:freelance|hire)",
    `looking for (?:a )?(?:new )?${ROLE}`,
    `seeking (?:a )?(?:new )?${ROLE}`,
  ].join("|"),
  "gi",
);

/**
 * @param {{ path: string; text: string; error?: string }[]} files
 * @param {string[]} extraTerms
 * @returns {{ path: string; match: string }[]}
 */
export function checkForbidden(files, extraTerms) {
  const hits = [];
  const terms = extraTerms.map((t) => t.trim()).filter(Boolean);
  for (const { path, text, error } of files) {
    if (error) {
      hits.push({ path, match: error });
      continue;
    }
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

const TEXT_EXT = new Set([".pdf", ".astro", ".ts", ".tsx", ".js", ".mjs", ".md", ".mdx", ".html", ".xml", ".txt", ".json", ".css", ".svg", ".yml", ".yaml"]);

function readEntry(p) {
  if (extname(p).toLowerCase() === ".pdf") {
    // Fail closed: a PDF we cannot read (e.g. a CV) might contain a phone number.
    try {
      return { path: p, text: execFileSync("pdftotext", ["-q", p, "-"], { encoding: "utf8" }) };
    } catch {
      return { path: p, text: "", error: "unreadable PDF (install poppler-utils for pdftotext)" };
    }
  }
  return { path: p, text: readFileSync(p, "utf8") };
}

function walk(p, out) {
  if (!existsSync(p)) return out;
  if (!statSync(p).isDirectory()) {
    out.push(readEntry(p));
    return out;
  }
  for (const name of readdirSync(p)) {
    const child = join(p, name);
    if (statSync(child).isDirectory()) walk(child, out);
    else if (TEXT_EXT.has(extname(child).toLowerCase())) out.push(readEntry(child));
  }
  return out;
}

/** Text of every checkable file under the given files and folders. */
export function collectFiles(paths) {
  return paths.flatMap((p) => walk(p, []));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dirs = process.argv.slice(2).length ? process.argv.slice(2) : ["src", "public", "dist", "README.md"];
  const terms = (process.env.FORBIDDEN_TERMS ?? "").split(",");
  const files = collectFiles(dirs);
  const hits = checkForbidden(files, terms);
  if (hits.length) {
    for (const h of hits) console.error(`forbidden: ${h.path}: ${h.match}`);
    process.exit(1);
  }
  console.log(`check-forbidden: ${files.length} files clean${terms.filter(Boolean).length ? `, ${terms.filter(Boolean).length} extra terms` : ""}`);
}
