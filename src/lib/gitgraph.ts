import type { Lane, TimelineEntry } from "@/data/timeline";

export interface GraphNode {
  id: string;
  x: number;
  y: number;
  lane: Lane;
  label: string;
  sub?: string;
  /** Extra line, full variant only. */
  detail?: string;
  when: string;
  head: boolean;
}

export interface GraphEdge {
  from: string;
  to: string | "main";
  lane: Lane;
  /** SVG path data, absolute commands, x/y pairs. */
  d: string;
}

export interface GraphLayout {
  width: number;
  height: number;
  labelX: number;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

const LANE_ORDER: Lane[] = ["main", "branch", "research"];
const LEFT = 24;
const TOP = 20;
const LABEL_GAP = 28;
const LABEL_WIDTH = 300;

interface Row {
  id: string;
  lane: Lane;
  label: string;
  sub?: string;
  detail?: string;
  when: string;
  head: boolean;
}

const span = (start: string, end?: string) => (end ? `${start} – ${end}` : start);

function compactRows(entries: TimelineEntry[]): Row[] {
  const rows: Row[] = [];
  const seen = new Map<string, Row & { roles: string[]; starts: string[]; ends: string[]; compactSub?: string }>();
  for (const e of entries) {
    if (e.group && seen.has(e.group)) {
      const row = seen.get(e.group)!;
      if (!row.roles.includes(e.role)) row.roles.push(e.role);
      row.ends.push(e.end ?? e.start);
      row.sub = row.compactSub ?? row.roles.join(", ");
      row.when = span(row.starts[0], row.ends.at(-1));
      row.head ||= Boolean(e.head);
      continue;
    }
    const row = {
      id: e.group ?? e.id,
      lane: e.lane,
      label: e.group ? e.compactLabel ?? e.title : e.title,
      sub: e.group && e.compactSub ? e.compactSub : e.role,
      when: span(e.start, e.end),
      head: Boolean(e.head),
      compactSub: e.compactSub,
      roles: [e.role],
      starts: [e.start],
      ends: [e.end ?? e.start],
    };
    if (e.group) seen.set(e.group, row);
    rows.push(row);
  }
  return rows.map(({ id, lane, label, sub, when, head }) => ({ id, lane, label, sub, when, head }));
}

function fullRows(entries: TimelineEntry[]): Row[] {
  return entries.map((e) => ({
    id: e.id,
    lane: e.lane,
    label: e.title,
    sub: e.role,
    detail: e.detail,
    when: span(e.start, e.end),
    head: Boolean(e.head),
  }));
}

/**
 * Lays the timeline out as a vertical git graph: one row per node, `main` on the
 * left, side lanes to the right, labels in a column clear of every line.
 */
export function layoutTimeline(
  entries: TimelineEntry[],
  variant: "compact" | "full",
  opts: { rowGap?: number; laneGap?: number } = {},
): GraphLayout {
  const rowGap = opts.rowGap ?? 56;
  const laneGap = opts.laneGap ?? 44;
  const laneX = (lane: Lane) => LEFT + LANE_ORDER.indexOf(lane) * laneGap;
  const rows = variant === "compact" ? compactRows(entries) : fullRows(entries);

  const half = rowGap / 2;
  // A side-lane first entry branches off half a row above itself; keep that inside the canvas.
  const top = TOP + (rows[0] && rows[0].lane !== "main" ? half : 0);
  const nodes: GraphNode[] = rows.map((r, i) => ({ ...r, x: laneX(r.lane), y: top + i * rowGap }));
  const edges: GraphEdge[] = [];
  let bottom = nodes.at(-1)?.y ?? TOP;
  let mainTop = nodes[0]?.y ?? TOP;

  for (const n of nodes) {
    if (n.lane === "main") continue;
    const y1 = n.y - half;
    const y2 = n.y + half;
    bottom = Math.max(bottom, y2);
    mainTop = Math.min(mainTop, y1);
    edges.push({
      from: n.id,
      to: "main",
      lane: n.lane,
      d: `M${LEFT} ${y1} C${n.x} ${y1} ${n.x} ${y1} ${n.x} ${n.y} C${n.x} ${y2} ${n.x} ${y2} ${LEFT} ${y2}`,
    });
  }
  if (nodes.length) {
    edges.unshift({ from: nodes[0].id, to: "main", lane: "main", d: `M${LEFT} ${mainTop} L${LEFT} ${bottom}` });
  }

  const maxX = Math.max(LEFT, ...nodes.map((n) => n.x));
  const labelX = maxX + LABEL_GAP;
  return { width: labelX + LABEL_WIDTH, height: bottom + TOP, labelX, nodes, edges };
}
