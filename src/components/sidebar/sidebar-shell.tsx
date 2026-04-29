"use client";

import {
  CompassIcon,
  DicesIcon,
  MoonIcon,
  RotateCcwIcon,
  SearchIcon,
  SunIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  PRESETS_BY_GROUP,
  type Preset,
  type PresetGroupId,
} from "@/lib/presets";

import { AiAssistant } from "./ai-assistant";
import { PresetCommandPalette, PresetTree } from "./preset-tree";

type SidebarShellProps = {
  activePresetId: string | null;
  onApplyPreset: (preset: Preset) => void;
  builderPrompt: string;
  onBuilderPromptChange: (value: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generatorNote: string;
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onReset: () => void;
  selectedCount: number;
};

export function SidebarShell({
  activePresetId,
  onApplyPreset,
  builderPrompt,
  onBuilderPromptChange,
  onGenerate,
  isGenerating,
  generatorNote,
  searchTerm,
  onSearchTermChange,
  onReset,
  selectedCount,
}: SidebarShellProps) {
  const handleShuffle = () => {
    const yourOwn = PRESETS_BY_GROUP["your-own" satisfies PresetGroupId];
    if (yourOwn.length === 0) return;
    const candidates = activePresetId
      ? yourOwn.filter((p) => p.id !== activePresetId)
      : yourOwn;
    const pick =
      candidates[Math.floor(Math.random() * candidates.length)] ?? yourOwn[0];
    onApplyPreset(pick);
  };

  return (
    <aside className="order-2 flex flex-col gap-3 xl:sticky xl:top-4 xl:order-1 xl:max-h-[calc(100dvh-2rem)] xl:self-start xl:overflow-y-auto xl:pr-1">
      <div className="relative overflow-hidden rounded-xl border border-border/60 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-sky-500/15 p-3 shadow-sm">
        <div className="pointer-events-none absolute inset-x-0 -top-12 h-24 bg-[radial-gradient(closest-side,theme(colors.fuchsia.400/30%),transparent)] blur-2xl" />
        <div className="relative flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-foreground/90 text-background ring-1 ring-foreground/10">
            <CompassIcon className="size-4" />
          </span>
          <div className="flex flex-col">
            <span className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
              Stack Atlas
            </span>
            <span className="text-sm font-semibold leading-tight">
              Designer
            </span>
          </div>
          <Badge
            className="ml-auto h-5 text-[10px] tracking-wide"
            variant="outline"
          >
            {selectedCount} picks
          </Badge>
          <ThemeToggle />
        </div>
      </div>

      <Card size="sm">
        <CardContent className="flex flex-col gap-2 pt-3 pb-3">
          <div className="flex items-center justify-between gap-2">
            <SectionLabel icon="presets">Presets</SectionLabel>
            <PresetCommandPalette onApplyPreset={onApplyPreset} />
          </div>
          <PresetTree
            activePresetId={activePresetId}
            onApplyPreset={onApplyPreset}
          />
          <Button
            className="mt-1"
            onClick={handleShuffle}
            size="sm"
            variant="outline"
          >
            <DicesIcon />
            Shuffle &ldquo;Your own&rdquo;
          </Button>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardContent className="flex flex-col gap-2.5 pt-3 pb-3">
          <SectionLabel icon="ai">AI assistant</SectionLabel>
          <AiAssistant
            builderPrompt={builderPrompt}
            generatorNote={generatorNote}
            isGenerating={isGenerating}
            onBuilderPromptChange={onBuilderPromptChange}
            onGenerate={onGenerate}
          />
        </CardContent>
      </Card>

      <Card size="sm">
        <CardContent className="flex flex-col gap-2 pt-3 pb-3">
          <SectionLabel icon="filter">Filter</SectionLabel>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-8 pl-7 text-[13px]"
              onChange={(event) => onSearchTermChange(event.target.value)}
              placeholder="Filter technologies"
              value={searchTerm}
            />
          </div>
          <Button onClick={onReset} size="sm" variant="outline">
            <RotateCcwIcon />
            Reset selection
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
}

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const current = mounted ? (theme === "system" ? resolvedTheme : theme) : null;
  const isDark = current === "dark";

  return (
    <Button
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="size-7 shrink-0"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      size="icon-xs"
      variant="ghost"
    >
      {!mounted ? (
        <span className="size-3.5" />
      ) : isDark ? (
        <SunIcon className="size-3.5" />
      ) : (
        <MoonIcon className="size-3.5" />
      )}
    </Button>
  );
}

function SectionLabel({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon: "presets" | "ai" | "filter";
}) {
  const dotClass = {
    presets: "bg-violet-500",
    ai: "bg-fuchsia-500",
    filter: "bg-sky-500",
  }[icon];

  return (
    <div className="flex items-center gap-1.5">
      <span aria-hidden className={cn("size-1.5 rounded-full", dotClass)} />
      <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
        {children}
      </span>
    </div>
  );
}
