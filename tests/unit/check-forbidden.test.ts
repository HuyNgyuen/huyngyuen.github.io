import { describe, it, expect } from "vitest";
import { checkForbidden, collectFiles } from "../../scripts/check-forbidden.mjs";

const file = (text: string) => [{ path: "x.html", text }];

describe("checkForbidden", () => {
  it("flags Vietnamese phone numbers in common formats", () => {
    expect(checkForbidden(file("call +84 (091)-234-56-78 now"), [])).toHaveLength(1);
    expect(checkForbidden(file("0912345678"), [])).toHaveLength(1);
    expect(checkForbidden(file("tel:+840912345678"), [])).toHaveLength(1);
  });

  it("flags job-seeking copy", () => {
    expect(checkForbidden(file("I'm open to work"), [])).toHaveLength(1);
    expect(checkForbidden(file("Hire me!"), [])).toHaveLength(1);
    expect(checkForbidden(file("Available for freelance"), [])).toHaveLength(1);
  });

  it("flags common variants of job-seeking copy", () => {
    for (const t of ["#OpenToWork", "open for work", "Available for hire", "I'm looking for a new job", "seeking new opportunities"]) {
      expect(checkForbidden(file(t), []), t).toHaveLength(1);
    }
  });

  it("flags extra terms case-insensitively", () => {
    expect(checkForbidden(file("built for foo corp"), ["Foo"])).toHaveLength(1);
  });

  it("matches extra terms as whole words only", () => {
    expect(checkForbidden(file("export function tagSlug() {}"), ["Lug"])).toEqual([]);
    expect(checkForbidden(file("the Lug app"), ["Lug"])).toHaveLength(1);
  });

  it("leaves ordinary dates, numbers and versions alone", () => {
    const ok = "2021 – 2026, 4.0% → 45.0%, 03/2026, 06/2023 – 09/2023, v7.4.5, 200 images, ISBN 978-604-45-2586-0, 1200×630";
    expect(checkForbidden(file(ok), [])).toEqual([]);
  });
});

describe("collectFiles", () => {
  it("accepts single files as well as folders", () => {
    const files = collectFiles(["README.md"]);
    expect(files.map((f: { path: string }) => f.path)).toEqual(["README.md"]);
  });

  it("reads the text inside PDFs", () => {
    const [pdf] = collectFiles(["tests/fixtures/phone.pdf"]);
    expect(checkForbidden([pdf], [])).toHaveLength(1);
  });
});
