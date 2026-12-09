import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../src/styles/tokens.css", import.meta.url), "utf8");
const light = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));
const token = (name: string) => light.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))![1];
const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe("light theme graphics contrast", () => {
  for (const lane of ["main", "branch", "merge"]) {
    it(`--${lane} reaches 3:1 against --bg`, () => {
      expect(contrast(token(lane), token("bg"))).toBeGreaterThanOrEqual(3);
    });
  }
});
