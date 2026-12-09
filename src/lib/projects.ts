export type ProjectKind = "project" | "game" | "coursework";

export interface ProjectLike {
  data: { order: number; kind: ProjectKind; featured: boolean };
}

export const KIND_LABELS: Record<ProjectKind, string> = {
  project: "Main projects",
  game: "Games",
  coursework: "Coursework",
};

export const KIND_SINGULAR: Record<ProjectKind, string> = {
  project: "Project",
  game: "Game",
  coursework: "Coursework",
};

export function sortProjects<T extends ProjectLike>(projects: T[]): T[] {
  return [...projects].sort((a, b) => a.data.order - b.data.order);
}

/** Featured projects for the home page, at most three. */
export function featured<T extends ProjectLike>(projects: T[]): T[] {
  return sortProjects(projects.filter((p) => p.data.featured)).slice(0, 3);
}

export function groupByKind<T extends ProjectLike>(projects: T[]): Record<ProjectKind, T[]> {
  const groups: Record<ProjectKind, T[]> = { project: [], game: [], coursework: [] };
  for (const p of sortProjects(projects)) groups[p.data.kind].push(p);
  return groups;
}
