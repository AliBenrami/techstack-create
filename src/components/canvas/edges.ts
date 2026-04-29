import { type Edge } from "@xyflow/react";

import {
  type CategoryId,
  type Technology,
  type TechnologyId,
} from "@/lib/stack-data";
import { type Slot } from "@/lib/stack-store";

/**
 * Canonical data-flow edges between category slots. Each tuple is a directed
 * dependency from `from` → `to`. We only render an edge when both ends are
 * present in the current selection.
 */
const CANONICAL_FLOW: Array<{
  from: CategoryId;
  to: CategoryId;
  label?: string;
}> = [
  { from: "frontend", to: "api-layer", label: "calls" },
  { from: "frontend", to: "backend", label: "calls" },
  { from: "api-layer", to: "backend" },
  { from: "backend", to: "data-access" },
  { from: "data-access", to: "database" },
  { from: "backend", to: "database" },
  { from: "backend", to: "queue" },
  { from: "backend", to: "search" },
  { from: "backend", to: "ai", label: "calls" },
  { from: "backend", to: "storage" },
  { from: "auth", to: "frontend", label: "guards" },
  { from: "auth", to: "backend", label: "guards" },
  { from: "frontend-deploy", to: "frontend", label: "hosts" },
  { from: "backend-deploy", to: "backend", label: "hosts" },
  { from: "runtime", to: "backend" },
  { from: "package-manager", to: "runtime" },
  { from: "automation", to: "frontend-deploy", label: "deploys" },
  { from: "automation", to: "backend-deploy", label: "deploys" },
  { from: "testing", to: "frontend", label: "tests" },
  { from: "observability", to: "backend", label: "watches" },
  { from: "analytics", to: "frontend", label: "tracks" },
  { from: "cms", to: "frontend", label: "feeds" },
  { from: "payments", to: "backend", label: "charges" },
];

export function buildEdges(slots: Slot[]): Edge[] {
  const occupied = new Map<CategoryId, TechnologyId>();
  for (const slot of slots) {
    occupied.set(slot.category, slot.technologyId);
  }

  const edges: Edge[] = [];
  for (const { from, to, label } of CANONICAL_FLOW) {
    const fromTech = occupied.get(from);
    const toTech = occupied.get(to);
    if (!fromTech || !toTech) continue;

    edges.push({
      id: `${fromTech}->${toTech}`,
      source: nodeIdFor(from),
      target: nodeIdFor(to),
      type: "smoothstep",
      animated: from === "backend" && to === "ai",
      label,
      style: {
        stroke: "var(--color-border)",
        strokeWidth: 1.25,
      },
      labelStyle: {
        fontSize: 10,
        fill: "var(--color-muted-foreground)",
      },
      labelBgStyle: {
        fill: "var(--color-background)",
        fillOpacity: 0.8,
      },
      labelBgPadding: [4, 2],
      labelBgBorderRadius: 4,
    });
  }

  return edges;
}

export const nodeIdFor = (category: CategoryId) => `slot-${category}`;

/** Approximate column index per category for the auto-layout. */
const CATEGORY_COLUMN: Record<CategoryId, number> = {
  "package-manager": 0,
  runtime: 0,
  frontend: 1,
  "frontend-deploy": 1,
  testing: 1,
  "api-layer": 2,
  backend: 2,
  "backend-deploy": 2,
  cms: 2,
  auth: 3,
  ai: 3,
  search: 3,
  database: 4,
  "data-access": 4,
  storage: 4,
  queue: 4,
  observability: 5,
  analytics: 5,
  payments: 5,
  automation: 5,
};

/** Approximate row inside each column. Even if multiple slots collide, React
 * Flow keeps them draggable so users can arrange them. */
const CATEGORY_ROW: Record<CategoryId, number> = {
  "package-manager": 0,
  runtime: 1,
  frontend: 0,
  "frontend-deploy": 1,
  testing: 2,
  "api-layer": 0,
  backend: 1,
  "backend-deploy": 2,
  cms: 3,
  auth: 0,
  ai: 1,
  search: 2,
  database: 0,
  "data-access": 1,
  storage: 2,
  queue: 3,
  observability: 0,
  analytics: 1,
  payments: 2,
  automation: 3,
};

const COLUMN_WIDTH = 220;
const ROW_HEIGHT = 130;
const ORIGIN_X = 40;
const ORIGIN_Y = 30;

export function positionFor(category: CategoryId) {
  return {
    x: ORIGIN_X + CATEGORY_COLUMN[category] * COLUMN_WIDTH,
    y: ORIGIN_Y + CATEGORY_ROW[category] * ROW_HEIGHT,
  };
}

/** Serialize the current canvas to a Mermaid `flowchart LR` string. */
export function buildMermaid(
  slots: Slot[],
  techMap: Record<TechnologyId, Technology>,
): string {
  if (slots.length === 0) {
    return `flowchart LR\n  empty["(empty stack)"]`;
  }

  const lines = ["flowchart LR"];
  const occupied = new Map<CategoryId, TechnologyId>();

  for (const slot of slots) {
    occupied.set(slot.category, slot.technologyId);
    const tech = techMap[slot.technologyId];
    if (!tech) continue;
    const id = mermaidId(slot.category);
    const safeName = tech.name.replaceAll('"', "'");
    lines.push(`  ${id}["${safeName}"]`);
  }

  for (const { from, to, label } of CANONICAL_FLOW) {
    if (!occupied.has(from) || !occupied.has(to)) continue;
    const fromId = mermaidId(from);
    const toId = mermaidId(to);
    lines.push(
      label ? `  ${fromId} -->|${label}| ${toId}` : `  ${fromId} --> ${toId}`,
    );
  }

  return lines.join("\n");
}

const mermaidId = (category: CategoryId) => category.replaceAll("-", "_");
