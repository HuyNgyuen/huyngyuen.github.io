export type Lane = "main" | "branch" | "research";

export interface TimelineEntry {
  id: string;
  /** "2021", "05/2025", "03/2026" */
  start: string;
  end?: string;
  title: string;
  role: string;
  lane: Lane;
  detail?: string;
  head?: boolean;
  /** Entries sharing a group collapse into one node in the compact graph. */
  group?: string;
  /** Label of the collapsed node; read from the first entry of the group. */
  compactLabel?: string;
  /** Second line of the collapsed node; read from the first entry of the group. Keep it short. */
  compactSub?: string;
}

/** Chronological order. Add a milestone by appending an entry. */
export const timeline: TimelineEntry[] = [
  {
    id: "sgu",
    start: "2021",
    end: "2026",
    title: "Saigon University",
    role: "Information Technology",
    lane: "main",
    detail: "Graduated in 2026.",
  },
  {
    id: "fpt-dev",
    start: "06/2023",
    end: "09/2023",
    title: "FPT IS",
    role: "Software Development Intern",
    lane: "branch",
    detail: "Built and tested features with React.js.",
    group: "fpt",
    compactLabel: "FPT IS internships",
    compactSub: "React, Playwright",
  },
  {
    id: "fpt-qa",
    start: "05/2025",
    end: "08/2025",
    title: "FPT IS",
    role: "QA / Automation Tester Intern",
    lane: "branch",
    detail: "Playwright tests with the Page Object Model, regression testing.",
    group: "fpt",
  },
  {
    id: "fjcai",
    start: "2026",
    title: "FJCAI 2026 paper",
    role: "Adversarial robustness",
    lane: "research",
    detail: "Accepted for presentation at FJCAI 2026.",
  },
  {
    id: "athl",
    start: "03/2026",
    title: "ATHL Solutions",
    role: "Software Engineer",
    lane: "main",
    detail: "Full-stack products: web platforms, Flutter apps and Zalo Mini Apps.",
    head: true,
  },
];
