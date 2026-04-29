"use client";

import { startTransition, useDeferredValue, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AnalysisFooter } from "@/components/analysis/analysis-footer";
import { SidebarShell } from "@/components/sidebar/sidebar-shell";
import { StackCanvas } from "@/components/canvas/stack-canvas";
import { CatalogProvider } from "@/lib/catalog-context";
import type { ResearchCatalog } from "@/lib/catalog.server";
import { cn } from "@/lib/utils";
import { type Preset } from "@/lib/presets";
import {
  CATEGORY_ORDER,
  MODE_MAP,
  MODES,
  TECHNOLOGIES,
  TECHNOLOGY_MAP,
  type CategoryId,
  type ProjectModeId,
  type TechnologyId,
} from "@/lib/stack-data";
import { useStackStore } from "@/lib/stack-store";

type RecommendationResponse = {
  intent: "generate" | "optimize";
  mode: ProjectModeId;
  selectedIds: TechnologyId[];
  added?: TechnologyId[];
  removed?: TechnologyId[];
  rationale: string;
  source: "gemini" | "heuristic" | "deterministic";
};

const OPTIMIZE_PATTERNS = [
  /optimize/i,
  /3d/i,
  /webgl/i,
  /three/i,
  /cheapest|cheap |free.tier/i,
  /cold.start/i,
  /type.safe|typesafe/i,
  /gpu|cuda|pytorch/i,
];

const isOptimizePrompt = (prompt: string) =>
  OPTIMIZE_PATTERNS.some((regex) => regex.test(prompt));

const normalize = (value: string) => value.toLowerCase().trim();

const fuzzyScore = (query: string, text: string) => {
  if (!query) {
    return 1;
  }

  const normalizedText = normalize(text);
  const directIndex = normalizedText.indexOf(query);

  if (directIndex >= 0) {
    return 1000 - directIndex;
  }

  let score = 0;
  let queryIndex = 0;

  for (let textIndex = 0; textIndex < normalizedText.length; textIndex += 1) {
    if (normalizedText[textIndex] === query[queryIndex]) {
      score += 10;
      queryIndex += 1;

      if (queryIndex === query.length) {
        return score;
      }
    }
  }

  return -1;
};

export function TechStackStudio({ catalog }: { catalog: ResearchCatalog }) {
  return (
    <CatalogProvider catalog={catalog}>
      <StudioInner />
    </CatalogProvider>
  );
}

function StudioInner() {
  const mode = useStackStore((s) => s.mode);
  const slots = useStackStore((s) => s.slots);
  const activePresetId = useStackStore((s) => s.activePresetId);
  const applyStack = useStackStore((s) => s.applyStack);
  const addTechnology = useStackStore((s) => s.addTechnology);
  const removeSlot = useStackStore((s) => s.removeSlot);

  const [searchTerm, setSearchTerm] = useState("");
  const [builderPrompt, setBuilderPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorNote, setGeneratorNote] = useState("");
  const [openSections, setOpenSections] = useState<string[]>([]);

  const deferredSearchTerm = useDeferredValue(normalize(searchTerm));

  const selectedIdSet = useMemo(
    () => new Set(slots.map((s) => s.technologyId)),
    [slots],
  );

  const selectedTechnologies = useMemo(
    () =>
      slots
        .map((s) => TECHNOLOGY_MAP[s.technologyId])
        .filter(Boolean),
    [slots],
  );

  const visibleCategories = useMemo(
    () =>
      CATEGORY_ORDER.filter((category) =>
        (category.modes as readonly ProjectModeId[]).includes(mode),
      )
        .map((category) => ({
          ...category,
          technologies: TECHNOLOGIES
            .filter(
              (technology) =>
                technology.category === category.id &&
                technology.modes.includes(mode),
            )
            .map((technology) => ({
              ...technology,
              score: fuzzyScore(
                deferredSearchTerm,
                `${technology.name} ${technology.summary} ${category.name}`,
              ),
            }))
            .filter((technology) => technology.score >= 0)
            .sort((left, right) => right.score - left.score),
        }))
        .filter((category) => category.technologies.length > 0),
    [deferredSearchTerm, mode],
  );

  const selectedCountByCategory = useMemo(() => {
    return CATEGORY_ORDER.reduce<Record<string, number>>((counts, category) => {
      counts[category.id] = selectedTechnologies.filter(
        (technology) => technology.category === category.id,
      ).length;
      return counts;
    }, {});
  }, [selectedTechnologies]);

  const applyPreset = (preset: Preset) => {
    startTransition(() => {
      applyStack({
        mode: preset.mode,
        technologyIds: preset.techIds,
        presetId: preset.id,
      });
    });
    setGeneratorNote("");
    setOpenSections([]);
    toast.success(`Applied "${preset.name}"`, {
      description: preset.blurb,
    });
  };

  const handleModeChange = (nextMode: ProjectModeId) => {
    applyStack({
      mode: nextMode,
      technologyIds: [...MODE_MAP[nextMode].defaults],
    });
    setGeneratorNote("");
    setOpenSections([]);
  };

  const toggleTechnology = (technologyId: TechnologyId) => {
    const tech = TECHNOLOGY_MAP[technologyId];
    if (!tech) return;
    const occupant = slots.find((s) => s.category === tech.category);

    if (occupant?.technologyId === technologyId) {
      removeSlot(tech.category as CategoryId);
    } else {
      addTechnology(technologyId);
    }
  };

  const resetSelection = () => {
    applyStack({
      mode,
      technologyIds: [...MODE_MAP[mode].defaults],
    });
    setSearchTerm("");
    setGeneratorNote("");
    setOpenSections([]);
  };

  const applyRecommendation = async () => {
    if (!builderPrompt.trim()) {
      setGeneratorNote("Add a brief first.");
      return;
    }

    setIsGenerating(true);
    const intent: "generate" | "optimize" = isOptimizePrompt(builderPrompt)
      ? "optimize"
      : "generate";

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          mode,
          prompt: builderPrompt,
          selectedIds: slots.map((s) => s.technologyId),
        }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(errBody?.error ?? "Request failed");
      }

      const result = (await response.json()) as RecommendationResponse;

      startTransition(() => {
        applyStack({
          mode: result.mode,
          technologyIds: result.selectedIds,
        });
      });

      setGeneratorNote(result.rationale);
      const sourceLabel =
        result.source === "gemini"
          ? "Gemini"
          : result.source === "deterministic"
            ? "DB"
            : "Heuristic";
      const intentLabel =
        result.intent === "optimize" ? "Optimization" : "Recommendation";
      const deltaSummary =
        result.intent === "optimize"
          ? `+${result.added?.length ?? 0}, -${result.removed?.length ?? 0}`
          : `${result.selectedIds.length} services`;
      toast.success(`${intentLabel} (${sourceLabel}) — ${deltaSummary}`, {
        description: result.rationale,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Recommendation unavailable.";
      setGeneratorNote(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1440px] grid-cols-1 gap-4 p-4 xl:grid-cols-[300px_minmax(0,1fr)]">
      <SidebarShell
        activePresetId={activePresetId || null}
        builderPrompt={builderPrompt}
        generatorNote={generatorNote}
        isGenerating={isGenerating}
        onApplyPreset={applyPreset}
        onBuilderPromptChange={setBuilderPrompt}
        onGenerate={applyRecommendation}
        onReset={resetSelection}
        onSearchTermChange={setSearchTerm}
        searchTerm={searchTerm}
        selectedCount={selectedTechnologies.length}
      />

      <section className="order-1 flex flex-col gap-4 xl:order-2">
        <Card size="sm">
          <CardContent className="flex flex-wrap items-center gap-1.5 pt-3 pb-3">
            <span className="mr-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
              Mode
            </span>
            {MODES.map((entry) => (
              <Button
                key={entry.id}
                onClick={() => handleModeChange(entry.id)}
                size="sm"
                variant={entry.id === mode ? "default" : "outline"}
              >
                {entry.id === "blank-slate" ? "Custom" : entry.name}
              </Button>
            ))}
            <Badge className="ml-auto" variant="outline">
              {MODE_MAP[mode].name}
            </Badge>
          </CardContent>
        </Card>

        <StackCanvas />

        <AnalysisFooter />

        {visibleCategories.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No matches</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Try a different filter or reset the current mode.
              </CardDescription>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <CardTitle>Catalog</CardTitle>
                <CardDescription>
                  Click a technology to add or replace it on the canvas.
                </CardDescription>
              </div>
              <Badge variant="outline">
                {selectedTechnologies.length} on canvas
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Accordion
              className="gap-0"
              multiple
              onValueChange={(value) => setOpenSections(value as string[])}
              value={openSections}
            >
              {visibleCategories.map((category, index) => (
                <AccordionItem key={category.id} value={category.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div
                      className="flex min-w-0 items-center gap-3"
                      id={category.id}
                    >
                      <span className="truncate">{category.name}</span>
                      <Badge variant="secondary">
                        {selectedCountByCategory[category.id] ?? 0}
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                      {category.technologies.map((technology) => {
                        const selected = selectedIdSet.has(technology.id);

                        return (
                          <Button
                            aria-pressed={selected}
                            className="h-auto min-h-20 items-start justify-start whitespace-normal px-3 py-3 text-left"
                            key={technology.id}
                            onClick={() => toggleTechnology(technology.id)}
                            variant={selected ? "default" : "outline"}
                          >
                            <span
                              className={cn(
                                "mr-3 flex size-8 shrink-0 items-center justify-center rounded-md border",
                                selected
                                  ? "border-primary-foreground/20"
                                  : "border-border",
                              )}
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d={technology.icon.path}
                                  fill={
                                    selected
                                      ? "currentColor"
                                      : `#${technology.icon.hex}`
                                  }
                                />
                              </svg>
                            </span>
                            <span className="flex min-w-0 flex-col gap-1">
                              <span className="truncate text-sm font-medium">
                                {technology.name}
                              </span>
                              <span
                                className={cn(
                                  "line-clamp-2 text-xs leading-5",
                                  selected
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground",
                                )}
                              >
                                {technology.summary}
                              </span>
                            </span>
                          </Button>
                        );
                      })}
                    </div>
                    {index < visibleCategories.length - 1 ? (
                      <Separator className="mt-4" />
                    ) : null}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
