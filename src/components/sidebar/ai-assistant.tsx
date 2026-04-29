"use client";

import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const QUICK_PROMPTS = [
  "Optimize for 3D rendering",
  "Cheapest free tier",
  "Lowest cold start",
  "Strongest type safety",
] as const;

type AiAssistantProps = {
  builderPrompt: string;
  onBuilderPromptChange: (value: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  generatorNote: string;
};

export function AiAssistant({
  builderPrompt,
  onBuilderPromptChange,
  onGenerate,
  isGenerating,
  generatorNote,
}: AiAssistantProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <Textarea
        className="min-h-[88px] resize-y text-[13px] leading-snug"
        disabled={isGenerating}
        onChange={(event) => onBuilderPromptChange(event.target.value)}
        placeholder="e.g. optimize for 3D rendering on Vite, or pick the cheapest free tier for a chatbot"
        rows={4}
        value={builderPrompt}
      />
      <div className="flex flex-wrap gap-1">
        {QUICK_PROMPTS.map((quick) => (
          <button
            className={cn(
              "rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground",
              isGenerating && "pointer-events-none opacity-50",
            )}
            key={quick}
            onClick={() => onBuilderPromptChange(quick)}
            type="button"
          >
            {quick}
          </button>
        ))}
      </div>
      <Button
        className="self-stretch"
        disabled={isGenerating}
        onClick={onGenerate}
      >
        <SparklesIcon />
        {isGenerating ? "Generating..." : "Generate stack"}
      </Button>
      {isGenerating ? (
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <TypingDots />
          <span>Thinking about your stack…</span>
        </div>
      ) : generatorNote ? (
        <p className="text-[11px] leading-snug text-muted-foreground">
          {generatorNote}
        </p>
      ) : null}
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex gap-0.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          className="inline-block size-1 rounded-full bg-muted-foreground/60 animate-[pulse_1.4s_ease-in-out_infinite]"
          key={i}
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </span>
  );
}
