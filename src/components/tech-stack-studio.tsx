"use client";

import { startTransition, useDeferredValue, useMemo, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  CATEGORY_ORDER,
  MODE_MAP,
  MODES,
  TECHNOLOGIES,
  TECHNOLOGY_MAP,
  type ProjectModeId,
  type TechnologyId,
} from "@/lib/stack-data";
import { buildStackSvg } from "@/lib/stack-svg";

type RecommendationResponse = {
  mode: ProjectModeId;
  selectedIds: TechnologyId[];
  rationale: string;
  source: "gemini" | "heuristic";
};

const DEFAULT_MODE = "blank-slate";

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

export function TechStackStudio() {
  const [mode, setMode] = useState<ProjectModeId>(DEFAULT_MODE);
  const [selectedIds, setSelectedIds] = useState<TechnologyId[]>([
    ...MODE_MAP[DEFAULT_MODE].defaults,
  ]);
  const [searchTerm, setSearchTerm] = useState("");
  const [builderPrompt, setBuilderPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorNote, setGeneratorNote] = useState("");
  const [openSections, setOpenSections] = useState<string[]>([]);

  const deferredSearchTerm = useDeferredValue(normalize(searchTerm));

  const selectedTechnologies = useMemo(
    () => selectedIds.map((id) => TECHNOLOGY_MAP[id]).filter(Boolean),
    [selectedIds],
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

  const stackSvg = useMemo(
    () => buildStackSvg({ mode, technologies: selectedTechnologies }),
    [mode, selectedTechnologies],
  );

  const selectedCountByCategory = useMemo(() => {
    return CATEGORY_ORDER.reduce<Record<string, number>>((counts, category) => {
      counts[category.id] = selectedTechnologies.filter(
        (technology) => technology.category === category.id,
      ).length;
      return counts;
    }, {});
  }, [selectedTechnologies]);

  const handleModeChange = (nextMode: ProjectModeId) => {
    setMode(nextMode);
    setSelectedIds([...MODE_MAP[nextMode].defaults]);
    setGeneratorNote("");
    setOpenSections([]);
  };

  const toggleTechnology = (technologyId: TechnologyId) => {
    setSelectedIds((current) =>
      current.includes(technologyId)
        ? current.filter((item) => item !== technologyId)
        : [...current, technologyId],
    );
  };

  const resetSelection = () => {
    setSelectedIds([...MODE_MAP[mode].defaults]);
    setSearchTerm("");
    setGeneratorNote("");
    setOpenSections([]);
  };

  const exportSvg = () => {
    const blob = new Blob([stackSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${mode}-stack-atlas.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const applyRecommendation = async () => {
    if (!builderPrompt.trim()) {
      setGeneratorNote("Add a brief first.");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, prompt: builderPrompt }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const result = (await response.json()) as RecommendationResponse;

      startTransition(() => {
        setMode(result.mode);
        setSelectedIds(result.selectedIds);
      });

      setGeneratorNote(
        `${result.source === "gemini" ? "Gemini" : "Heuristic"} recommendation ready.`,
      );
    } catch {
      setGeneratorNote("Recommendation unavailable.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-7xl grid-cols-1 gap-4 p-4 xl:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="order-2 flex flex-col gap-4 xl:sticky xl:top-4 xl:order-1 xl:self-start">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Mode</CardTitle>
            <CardDescription>Start custom. Presets are examples.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {MODES.map((entry) => (
              <Button
                key={entry.id}
                onClick={() => handleModeChange(entry.id)}
                variant={entry.id === mode ? "default" : "outline"}
              >
                {entry.id === "blank-slate" ? "Custom stack" : entry.name}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Generate</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Textarea
              onChange={(event) => setBuilderPrompt(event.target.value)}
              placeholder="Describe the stack"
              rows={6}
              value={builderPrompt}
            />
            <Button disabled={isGenerating} onClick={applyRecommendation}>
              {isGenerating ? "Generating..." : "Generate stack"}
            </Button>
            {generatorNote ? (
              <CardDescription>{generatorNote}</CardDescription>
            ) : null}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Input
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Filter technologies"
              value={searchTerm}
            />
            <Button onClick={resetSelection} variant="outline">
              Reset
            </Button>
          </CardContent>
        </Card>

      </aside>

      <section className="order-1 flex flex-col gap-4 xl:order-2">
        {visibleCategories.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No matches</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Try a different filter or reset the current mode.</CardDescription>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardContent className="pt-4">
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
                        const selected = selectedIds.includes(technology.id);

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
                                selected ? "border-primary-foreground/20" : "border-border",
                              )}
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d={technology.icon.path}
                                  fill={selected ? "currentColor" : `#${technology.icon.hex}`}
                                />
                              </svg>
                            </span>
                            <span className="flex min-w-0 flex-col gap-1">
                              <span className="truncate text-sm font-medium">{technology.name}</span>
                              <span
                                className={cn(
                                  "line-clamp-2 text-xs leading-5",
                                  selected ? "text-primary-foreground/80" : "text-muted-foreground",
                                )}
                              >
                                {technology.summary}
                              </span>
                            </span>
                          </Button>
                        );
                      })}
                    </div>
                    {index < visibleCategories.length - 1 ? <Separator className="mt-4" /> : null}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Separator />

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>{MODE_MAP[mode].name}</CardTitle>
              <Badge variant="outline">{selectedTechnologies.length} selected</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button
              disabled={selectedTechnologies.length === 0}
              onClick={exportSvg}
              variant="outline"
            >
              Download SVG
            </Button>
            <div
              aria-label={MODE_MAP[mode].name}
              className="hidden overflow-hidden rounded-lg border md:block"
              dangerouslySetInnerHTML={{ __html: stackSvg }}
            />
            <div className="flex flex-wrap gap-2 md:hidden">
              {selectedTechnologies.map((technology) => (
                <Badge key={technology.id} variant="outline">
                  {technology.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
