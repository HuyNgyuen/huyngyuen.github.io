import { describe, it, expect } from "vitest";
import { featured, groupByKind, sortProjects, KIND_LABELS, KIND_SINGULAR } from "@/lib/projects";

type Kind = "project" | "game" | "coursework";
const p = (id: string, order: number, kind: Kind = "project", isFeatured = false) => ({
  id,
  data: { order, kind, featured: isFeatured },
});

describe("sortProjects", () => {
  it("sorts by order ascending", () => {
    expect(sortProjects([p("b", 2), p("a", 1)]).map((x) => x.id)).toEqual(["a", "b"]);
  });
});

describe("featured", () => {
  it("returns at most three, in order", () => {
    const out = featured([p("d", 4, "project", true), p("a", 1, "project", true), p("c", 3, "project", true), p("b", 2, "project", true)]);
    expect(out.map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
});

describe("groupByKind", () => {
  it("puts DSA Starter under coursework", () => {
    const g = groupByKind([p("dsa-starter", 10, "coursework"), p("wallshare", 1), p("pacman", 7, "game")]);
    expect(g.coursework.map((x) => x.id)).toEqual(["dsa-starter"]);
    expect(g.project.map((x) => x.id)).toEqual(["wallshare"]);
    expect(g.game.map((x) => x.id)).toEqual(["pacman"]);
  });
});

describe("kind labels", () => {
  it("name the main group differently from the page title", () => {
    expect(KIND_LABELS.project).toBe("Main projects");
    expect(KIND_SINGULAR).toEqual({ project: "Project", game: "Game", coursework: "Coursework" });
  });
});
