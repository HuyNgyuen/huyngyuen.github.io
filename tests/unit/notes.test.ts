import { describe, it, expect } from "vitest";
import { filterPublished, readingTime, tagIndex } from "@/lib/notes";

const note = (id: string, pubDate: string, draft = false, tags: string[] = []) => ({
  id,
  data: { draft, pubDate: new Date(pubDate), tags },
});

describe("filterPublished", () => {
  it("drops drafts and sorts newest first", () => {
    const out = filterPublished([
      note("old", "2026-01-01"),
      note("draft", "2026-12-01", true),
      note("new", "2026-06-01"),
    ]);
    expect(out.map((n) => n.id)).toEqual(["new", "old"]);
  });
});

describe("readingTime", () => {
  it("is at least one minute for empty text", () => {
    expect(readingTime("")).toBe(1);
  });
  it("uses 220 words per minute", () => {
    expect(readingTime(Array(440).fill("word").join(" "))).toBe(2);
  });
});

describe("tagIndex", () => {
  it("counts tags across published notes", () => {
    const idx = tagIndex([note("a", "2026-01-01", false, ["flutter", "testing"]), note("b", "2026-01-02", false, ["testing"])]);
    expect(idx.get("testing")).toBe(2);
    expect(idx.get("flutter")).toBe(1);
  });
});

import { tagSlug } from "@/lib/notes";
describe("tagSlug", () => {
  it("keeps C, C++ and C# apart", () => {
    const slugs = ["C", "C++", "C#"].map(tagSlug);
    expect(new Set(slugs).size).toBe(3);
  });
  it("strips Vietnamese diacritics", () => {
    expect(tagSlug("kiểm-thử")).toBe("kiem-thu");
    expect(tagSlug("Đồ án")).toBe("do-an");
  });
});

import { feedLanguage } from "@/lib/notes";
describe("feedLanguage", () => {
  const n = (lang: "en" | "vi") => ({ data: { draft: false, pubDate: new Date(), lang } });
  it("uses the shared language of every item", () => {
    expect(feedLanguage([n("vi"), n("vi")])).toBe("vi");
  });
  it("is undefined when languages are mixed", () => {
    expect(feedLanguage([n("vi"), n("en")])).toBeUndefined();
  });
  it("defaults to en for an empty feed", () => {
    expect(feedLanguage([])).toBe("en");
  });
});
