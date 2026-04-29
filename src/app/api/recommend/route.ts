import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  MODE_MAP,
  MODES,
  TECHNOLOGIES,
  TECHNOLOGY_MAP,
  type ProjectModeId,
  type TechnologyId,
} from "@/lib/stack-data";

type RequestBody = {
  mode?: ProjectModeId;
  prompt?: string;
};

type RecommendationPayload = {
  mode: ProjectModeId;
  selectedIds: TechnologyId[];
  rationale: string;
  source: "gemini" | "heuristic";
};

const normalizeMode = (value?: string): ProjectModeId => {
  return MODES.some((mode) => mode.id === value)
    ? (value as ProjectModeId)
    : "blank-slate";
};

const keywordMap: Array<{ pattern: RegExp; ids: TechnologyId[]; mode?: ProjectModeId }> = [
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
  {
    pattern: /(monorepo|workspace)/i,
    ids: ["pnpm", "turborepo"],
  },
  {
    pattern: /(bun)/i,
    ids: ["bun-runtime", "bun-package-manager"],
  },
  {
    pattern: /(vercel)/i,
    ids: ["vercel-frontend", "vercel-backend"],
  },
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

const buildHeuristicRecommendation = (
  prompt: string,
  requestedMode: ProjectModeId,
): RecommendationPayload => {
  let mode = requestedMode;
  const selected = new Set<TechnologyId>(MODE_MAP[requestedMode].defaults);

  for (const rule of keywordMap) {
    if (rule.pattern.test(prompt)) {
      if (rule.mode) {
        mode = rule.mode;
      }

      for (const id of rule.ids) {
        selected.add(id);
      }
    }
  }

  const finalIds = Array.from(selected).filter((id) =>
    TECHNOLOGY_MAP[id].modes.includes(mode),
  );

  return {
    mode,
    selectedIds: finalIds,
    rationale: "Built from the selected mode, then refined with keyword matches from your brief.",
    source: "heuristic",
  };
};

export async function POST(request: Request) {
  const body = (await request.json()) as RequestBody;
  const requestedMode = normalizeMode(body.mode);
  const prompt = body.prompt?.trim();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(buildHeuristicRecommendation(prompt, requestedMode));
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
      return NextResponse.json(buildHeuristicRecommendation(prompt, requestedMode));
    }

    return NextResponse.json({
      mode,
      selectedIds,
      rationale:
        parsed.rationale ??
        "Selected a stack that separates app layers and operational concerns cleanly.",
      source: "gemini",
    } satisfies RecommendationPayload);
  } catch {
    return NextResponse.json(buildHeuristicRecommendation(prompt, requestedMode));
  }
}
