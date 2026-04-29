"use client";

import { ChevronRightIcon, InfoIcon, SearchIcon, SparklesIcon } from "lucide-react";
import { useMemo, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  PRESET_GROUPS,
  PRESETS_BY_GROUP,
  type Preset,
  type PresetGroupId,
} from "@/lib/presets";

type PresetTreeProps = {
  activePresetId: string | null;
  onApplyPreset: (preset: Preset) => void;
};

/** Fuzzy-search presets via cmdk (⌘K-style palette). */
export function PresetCommandPalette({
  onApplyPreset,
}: {
  onApplyPreset: (preset: Preset) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        className="h-7 shrink-0 gap-1 px-2 text-[11px]"
        onClick={() => setOpen(true)}
        size="sm"
        variant="outline"
      >
        <SearchIcon className="size-3" />
        Search
      </Button>
      <CommandDialog
        description="Type to filter presets by name or description."
        onOpenChange={setOpen}
        open={open}
        title="Search presets"
      >
        <Command className="rounded-xl border-none shadow-none">
          <CommandInput placeholder="Search presets…" />
          <CommandList>
            <CommandEmpty>No presets match.</CommandEmpty>
            {PRESET_GROUPS.map((group) => (
              <CommandGroup heading={group.name} key={group.id}>
                {PRESETS_BY_GROUP[group.id].map((preset) => (
                  <CommandItem
                    className="flex-col items-start gap-0.5 py-2"
                    key={preset.id}
                    onSelect={() => {
                      onApplyPreset(preset);
                      setOpen(false);
                    }}
                    value={`${preset.name} ${preset.blurb} ${group.name}`}
                  >
                    <span className="w-full truncate font-medium">{preset.name}</span>
                    <span className="w-full truncate text-xs text-muted-foreground">
                      {preset.blurb}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

export function PresetTree({ activePresetId, onApplyPreset }: PresetTreeProps) {
  const initialOpen = useMemo(() => {
    if (!activePresetId) {
      return ["web"];
    }
    const groupForActive = PRESET_GROUPS.find((group) =>
      PRESETS_BY_GROUP[group.id].some((preset) => preset.id === activePresetId),
    );
    return [groupForActive?.id ?? "web"];
  }, [activePresetId]);

  const [openGroups, setOpenGroups] = useState<string[]>(initialOpen);

  return (
    <ScrollArea className="-mx-1 max-h-[420px] pr-1">
      <Accordion
        className="gap-1"
        multiple
        onValueChange={(value) => setOpenGroups(value as string[])}
        value={openGroups}
      >
        {PRESET_GROUPS.map((group) => {
          const presets = PRESETS_BY_GROUP[group.id];

          return (
            <AccordionItem
              className="rounded-lg border border-border/50 bg-card/40 px-2.5 backdrop-blur-sm transition-colors hover:bg-card/70 not-last:border-b"
              key={group.id}
              value={group.id}
            >
              <AccordionTrigger className="py-2.5 hover:no-underline">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <GroupGlyph groupId={group.id} />
                  <div className="flex min-w-0 flex-col items-start">
                    <span className="text-sm font-medium leading-tight">
                      {group.name}
                    </span>
                    <span className="truncate text-[11px] leading-tight text-muted-foreground">
                      {group.description}
                    </span>
                  </div>
                  <Badge
                    className="ml-auto shrink-0 text-[10px] tracking-wide uppercase"
                    variant="secondary"
                  >
                    {presets.length}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="flex flex-col gap-1 pb-1.5 pl-1">
                  {presets.map((preset) => (
                    <li key={preset.id}>
                      <PresetRow
                        active={preset.id === activePresetId}
                        onApply={() => onApplyPreset(preset)}
                        preset={preset}
                      />
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </ScrollArea>
  );
}

type PresetRowProps = {
  active: boolean;
  onApply: () => void;
  preset: Preset;
};

function PresetRow({ active, onApply, preset }: PresetRowProps) {
  return (
    <div
      className={cn(
        "group/preset flex items-center gap-1 rounded-md border border-transparent pl-1 pr-1 transition-colors",
        active
          ? "border-primary/30 bg-primary/5"
          : "hover:border-border/60 hover:bg-muted/40",
      )}
    >
      <Button
        className={cn(
          "h-auto min-w-0 flex-1 justify-start whitespace-normal py-1.5 px-2 text-left",
          active ? "text-foreground" : "text-foreground/85",
        )}
        onClick={onApply}
        size="sm"
        variant="ghost"
      >
        <ChevronRightIcon
          className={cn(
            "size-3 shrink-0 transition-transform",
            active && "translate-x-0.5 text-primary",
          )}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] leading-tight font-medium">
            {preset.name}
          </span>
          <span className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {preset.blurb}
          </span>
        </span>
      </Button>
      {preset.rationale ? (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                aria-label={`Why ${preset.name}?`}
                size="icon-xs"
                variant="ghost"
              />
            }
          >
            <InfoIcon className="size-3 text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-72"
            side="right"
            sideOffset={12}
          >
            <div className="flex items-start gap-2">
              <SparklesIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium leading-tight">
                  {preset.name}
                </p>
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  {preset.rationale}
                </p>
                <p className="pt-1 text-[10px] uppercase tracking-wider text-muted-foreground/70">
                  {preset.techIds.length} technologies preselected
                </p>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}

function GroupGlyph({ groupId }: { groupId: PresetGroupId }) {
  const colorClass: Record<PresetGroupId, string> = {
    web: "from-sky-500/30 to-violet-500/30 text-sky-700 dark:text-sky-300",
    ai: "from-violet-500/30 to-fuchsia-500/30 text-fuchsia-700 dark:text-fuchsia-300",
    ml: "from-amber-500/30 to-rose-500/30 text-amber-700 dark:text-amber-300",
    apis: "from-emerald-500/30 to-teal-500/30 text-emerald-700 dark:text-emerald-300",
    "your-own": "from-zinc-500/20 to-zinc-700/20 text-zinc-700 dark:text-zinc-300",
  };

  const labelMap: Record<PresetGroupId, string> = {
    web: "WEB",
    ai: "AI",
    ml: "ML",
    apis: "API",
    "your-own": "YOU",
  };

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-[9px] font-bold tracking-wider ring-1 ring-foreground/5",
        colorClass[groupId],
      )}
    >
      {labelMap[groupId]}
    </span>
  );
}
