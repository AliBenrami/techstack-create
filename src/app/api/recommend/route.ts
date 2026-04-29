import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { loadOptimizationsForScenario } from "@/lib/catalog.server";
import {
  MODE_MAP,
  MODES,
  TECHNOLOGIES,
  TECHNOLOGY_MAP,
  type ProjectModeId,
  type TechnologyId,
} from "@/lib/stack-data";

type RequestBody = {
  intent?: "generate" | "optimize";
  mode?: ProjectModeId;
  prompt?: string;
  /** For optimize intent — scenario slug to look up in the optimizations table. */
  scenario?: string;
  /** Currently selected tech ids; used to compute deltas for optimize. */
  selectedIds?: TechnologyId[];
};

type RecommendationPayload = {
  intent: "generate" | "optimize";
  mode: ProjectModeId;
  selectedIds: TechnologyId[];
  /** Optional explicit deltas the client can highlight in the UI. */
  added?: TechnologyId[];
  removed?: TechnologyId[];
  rationale: string;
  source: "gemini" | "heuristic" | "deterministic";
};

const normalizeMode = (value?: string): ProjectModeId => {
  return MODES.some((mode) => mode.id === value)
    ? (value as ProjectModeId)
    : "blank-slate";
};

// =====================================================================
// SCENARIO MATCHING — keywords map free-text to a scenario slug for
// deterministic optimize lookups via the DB.
// =====================================================================

const SCENARIO_PATTERNS: Array<{
  pattern: RegExp;
  scenario: string;
}> = [
  { pattern: /(3d|webgl|three\.?js|r3f|threlte|gltf|glb)/i, scenario: "3d-rendering" },
  { pattern: /(cheapest|free tier|free-tier|cost(?:-| )save|broke)/i, scenario: "cheapest-free" },
  { pattern: /(cold start|edge|fast start|low latency)/i, scenario: "lowest-cold-start" },
  { pattern: /(type safe|type[- ]safety|typesafe|strict types)/i, scenario: "strongest-types" },
  { pattern: /(gpu|cuda|train|fine[- ]tune|pytorch)/i, scenario: "gpu-compute" },
];

const detectScenario = (prompt: string) => {
  for (const entry of SCENARIO_PATTERNS) {
    if (entry.pattern.test(prompt)) return entry.scenario;
  }
  return null;
};

// =====================================================================
// OPTIMIZE intent — DB-driven deterministic deltas, optionally polished by Gemini.
// =====================================================================

async function buildOptimizeResponse({
  scenario,
  mode,
  selectedIds,
  prompt,
}: {
  scenario: string;
  mode: ProjectModeId;
  selectedIds: TechnologyId[];
  prompt: string;
}): Promise<RecommendationPayload> {
  const rows = await loadOptimizationsForScenario(scenario);

  const addSet = new Set<TechnologyId>(selectedIds);
  const removeSet = new Set<TechnologyId>();
  const explanations: string[] = [];

  for (const row of rows) {
    for (const id of row.recommendAddIds) {
      addSet.add(id as TechnologyId);
    }
    for (const id of row.recommendRemoveIds) {
      removeSet.add(id as TechnologyId);
    }
    explanations.push(row.note);
  }

  // apply removes after adds so a "swap" works
  for (const id of removeSet) {
    addSet.delete(id);
  }

  const finalIds = Array.from(addSet).filter(
    (id) =>
      id in TECHNOLOGY_MAP && TECHNOLOGY_MAP[id].modes.includes(mode),
  );

  const rationale =
    explanations.join(" ") ||
    `No specific notes for "${scenario}". Selection unchanged.`;

  // Optional Gemini polish — keeps the rationale snappy.
  let source: RecommendationPayload["source"] = "deterministic";
  let polished = rationale;
  if (process.env.GEMINI_API_KEY && rows.length > 0) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Summarize this stack-tuning advice in one short sentence (~25 words). Be concrete; never invent tech names.\n\nScenario: ${scenario}\nUser brief: ${prompt}\nNotes: ${rationale}`,
        config: { temperature: 0.3 },
      });
      const text = response.text?.trim();
      if (text) {
        polished = text.replaceAll(/\s+/g, " ");
        source = "gemini";
      }
    } catch {
      // ignore; we already have a valid deterministic rationale.
    }
  }

  const added = finalIds.filter((id) => !selectedIds.includes(id));
  const removed = selectedIds.filter((id) => !finalIds.includes(id));

  return {
    intent: "optimize",
    mode,
    selectedIds: finalIds,
    added,
    removed,
    rationale: polished,
    source,
  };
}

// =====================================================================
// GENERATE intent — keyword-mapped heuristic fallback (preserved from v1).
// =====================================================================

const keywordMap: Array<{
  pattern: RegExp;
  ids: TechnologyId[];
  mode?: ProjectModeId;
}> = [
  {
    pattern: /(ai|agent|llm|prompt|rag|vector|chatbot)/i,
    ids: ["gemini", "openai", "langchain", "qdrant", "supabase", "playwright-automation"],
    mode: "ai-stack",
  },
  {
    pattern: /(enterprise|audit|monitor|observability|scale|multi-tenant)/i,
    ids: ["nest", "docker", "sentry", "grafana", "datadog", "render-backend"],
    mode: "web-advanced",
  },
  {
    pattern: /(payments|billing|subscription|checkout)/i,
    ids: ["stripe", "paddle"],
    mode: "web-advanced",
  },
  {
    pattern: /(edge|global|latency|worker)/i,
    ids: ["cloudflare-pages", "cloudflare-workers", "hono"],
  },
  {
    pattern: /(realtime|chat|stream)/i,
    ids: ["redis", "supabase", "playwright-automation"],
  },
  {
    pattern: /(python|ml|model hosting)/i,
    ids: ["fastapi", "django", "huggingface"],
  },
  { pattern: /(monorepo|workspace)/i, ids: ["pnpm", "turborepo"] },
  { pattern: /(bun)/i, ids: ["bun-runtime", "bun-package-manager"] },
  { pattern: /(vercel)/i, ids: ["vercel-frontend", "vercel-backend"] },
  {
    pattern: /(analytics|product analytics|tracking)/i,
    ids: ["posthog", "google-analytics"],
  },
  {
    pattern: /(cms|content|blog|marketing site)/i,
    ids: ["sanity", "contentful"],
  },
  {
    pattern: /(search|indexing|discovery)/i,
    ids: ["algolia", "elasticsearch"],
  },
];

const buildHeuristicGenerate = (
  prompt: string,
  requestedMode: ProjectModeId,
): RecommendationPayload => {
  let mode = requestedMode;
  const selected = new Set<TechnologyId>(MODE_MAP[requestedMode].defaults);

  for (const rule of keywordMap) {
    if (rule.pattern.test(prompt)) {
      if (rule.mode) mode = rule.mode;
      for (const id of rule.ids) selected.add(id);
    }
  }

  const finalIds = Array.from(selected).filter(
    (id) =>
      id in TECHNOLOGY_MAP && TECHNOLOGY_MAP[id].modes.includes(mode),
  );

  return {
    intent: "generate",
    mode,
    selectedIds: finalIds,
    rationale:
      "Built from the selected mode, then refined with keyword matches from your brief.",
    source: "heuristic",
  };
};

async function buildGenerateResponse({
  prompt,
  requestedMode,
}: {
  prompt: string;
  requestedMode: ProjectModeId;
}): Promise<RecommendationPayload> {
  if (!process.env.GEMINI_API_KEY) {
    return buildHeuristicGenerate(prompt, requestedMode);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const catalog = TECHNOLOGIES.map((technology) => ({
      id: technology.id,
      name: technology.name,
      category: technology.category,
      modes: technology.modes,
      summary: technology.summary,
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are recommending a technology stack for a stack-builder application.

Requested mode: ${requestedMode}
Allowed modes: ${MODES.map((mode) => mode.id).join(", ")}
Available technologies:
${JSON.stringify(catalog)}

User brief:
${prompt}

Return only JSON with:
- mode: one allowed mode
- selectedIds: an array of technology ids from the catalog
- rationale: one sentence

Keep the recommendation practical and customizable. It is valid to choose separate frontend and backend deployment tools, separate runtime and package manager choices, and separate automation and testing tools.
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.35,
      },
    });

    const parsed = JSON.parse(response.text ?? "{}") as {
      mode?: ProjectModeId;
      selectedIds?: string[];
      rationale?: string;
    };

    const mode = normalizeMode(parsed.mode);
    const selectedIds = (parsed.selectedIds ?? []).filter(
      (id): id is TechnologyId =>
        id in TECHNOLOGY_MAP &&
        TECHNOLOGY_MAP[id as TechnologyId].modes.includes(mode),
    );

    if (selectedIds.length === 0) {
      return buildHeuristicGenerate(prompt, requestedMode);
    }

    return {
      intent: "generate",
      mode,
      selectedIds,
      rationale:
        parsed.rationale ??
        "Selected a stack that separates app layers and operational concerns cleanly.",
      source: "gemini",
    };
  } catch {
    return buildHeuristicGenerate(prompt, requestedMode);
  }
}

// =====================================================================
// HANDLER
// =====================================================================

export async function POST(request: Request) {
  const body = (await request.json()) as RequestBody;
  const requestedMode = normalizeMode(body.mode);
  const prompt = body.prompt?.trim() ?? "";
  const intent: "generate" | "optimize" =
    body.intent === "optimize" ? "optimize" : "generate";

  if (!prompt && intent === "generate") {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  if (intent === "optimize") {
    const scenario = body.scenario ?? detectScenario(prompt);
    if (!scenario) {
      return NextResponse.json({
        error:
          "Couldn't detect an optimization scenario. Try mentioning 3D, cost, cold start, or types.",
      }, { status: 400 });
    }
    const selectedIds = (body.selectedIds ?? []).filter(
      (id): id is TechnologyId => id in TECHNOLOGY_MAP,
    );
    const payload = await buildOptimizeResponse({
      scenario,
      mode: requestedMode,
      selectedIds,
      prompt,
    });
    return NextResponse.json(payload satisfies RecommendationPayload);
  }

  const payload = await buildGenerateResponse({
    prompt,
    requestedMode,
  });
  return NextResponse.json(payload satisfies RecommendationPayload);
}
