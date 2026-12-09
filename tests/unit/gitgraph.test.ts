import { describe, it, expect } from "vitest";
import { layoutTimeline } from "@/lib/gitgraph";
import { timeline, type TimelineEntry } from "@/data/timeline";

const controlXs = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).filter((_, i) => i % 2 === 0);

describe("layoutTimeline", () => {
  it("compact merges a group into one node", () => {
    const g = layoutTimeline(timeline, "compact");
    expect(g.nodes).toHaveLength(4);
    expect(g.nodes.filter((n) => n.label === "FPT IS internships")).toHaveLength(1);
  });

  it("full keeps every entry", () => {
    expect(layoutTimeline(timeline, "full").nodes).toHaveLength(5);
  });

  it("orders lanes main < branch < research", () => {
    const g = layoutTimeline(timeline, "full");
    const x = (lane: string) => g.nodes.find((n) => n.lane === lane)!.x;
    expect(x("main")).toBeLessThan(x("branch"));
    expect(x("branch")).toBeLessThan(x("research"));
  });

  it("puts labels clear of every node and edge", () => {
    for (const variant of ["compact", "full"] as const) {
      const g = layoutTimeline(timeline, variant);
      const maxX = Math.max(...g.nodes.map((n) => n.x), ...g.edges.flatMap((e) => controlXs(e.d)));
      expect(g.labelX).toBeGreaterThan(maxX + 12);
    }
  });

  it("orders rows chronologically with the head last", () => {
    const g = layoutTimeline(timeline, "full");
    expect(g.nodes[0].id).toBe("sgu");
    expect(g.nodes.at(-1)!.head).toBe(true);
    for (let i = 1; i < g.nodes.length; i++) expect(g.nodes[i].y).toBeGreaterThan(g.nodes[i - 1].y);
  });

  it("reflows when an entry is added", () => {
    const extra: TimelineEntry = { id: "talk", start: "2027", title: "Talk", role: "Speaker", lane: "branch" };
    const before = layoutTimeline(timeline, "full");
    const after = layoutTimeline([...timeline, extra], "full");
    expect(after.height).toBeGreaterThan(before.height);
    expect(new Set(after.nodes.map((n) => n.y)).size).toBe(after.nodes.length);
  });

  it("flags exactly one head, ATHL", () => {
    const heads = layoutTimeline(timeline, "compact").nodes.filter((n) => n.head);
    expect(heads.map((n) => n.id)).toEqual(["athl"]);
  });

  it("carries detail only in the full variant", () => {
    const full = layoutTimeline(timeline, "full").nodes.find((n) => n.id === "fpt-qa")!;
    const compact = layoutTimeline(timeline, "compact").nodes.find((n) => n.label === "FPT IS internships")!;
    expect(full.sub).toBe("QA / Automation Tester Intern");
    expect(full.detail).toContain("Playwright");
    expect(compact.detail).toBeUndefined();
    expect(compact.sub).toBe("React, Playwright");
  });

  it("draws one edge path per branch node, leaving and rejoining main", () => {
    const g = layoutTimeline(timeline, "compact");
    expect(g.edges.filter((e) => e.lane !== "main")).toHaveLength(2);
    expect(g.edges.every((e) => e.d.startsWith("M"))).toBe(true);
  });
});

describe("compact sub for merged groups", () => {
  it("uses the group's compactSub when given", () => {
    const g = layoutTimeline(timeline, "compact");
    expect(g.nodes.find((n) => n.label === "FPT IS internships")!.sub).toBe("React, Playwright");
  });
});

describe("edge cases", () => {
  it("keeps a side-lane first entry inside the canvas and joined to main", () => {
    const entries: TimelineEntry[] = [
      { id: "a", start: "2020", title: "Side", role: "r", lane: "branch" },
      { id: "b", start: "2021", title: "Main", role: "r", lane: "main" },
    ];
    const g = layoutTimeline(entries, "full");
    const ys = g.edges.flatMap((e) => (e.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).filter((_, i) => i % 2 === 1));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    const main = g.edges.find((e) => e.lane === "main")!;
    const branch = g.edges.find((e) => e.lane === "branch")!;
    const mainTop = Number(main.d.match(/^M\S+ (\S+)/)![1]);
    const branchTop = Number(branch.d.match(/^M\S+ (\S+)/)![1]);
    expect(mainTop).toBeLessThanOrEqual(branchTop);
  });
});
