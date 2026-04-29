"use client";

import {
  Handle,
  Position,
  type NodeProps,
} from "@xyflow/react";
import { motion } from "framer-motion";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  XIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCatalog } from "@/lib/catalog-context";
import {
  CATEGORY_ORDER,
  TECHNOLOGY_MAP,
  type CategoryId,
  type TechnologyId,
} from "@/lib/stack-data";
import { alternativesFor, useStackStore } from "@/lib/stack-store";
import { cn } from "@/lib/utils";

export type LogoNodeData = {
  category: CategoryId;
  technologyId: TechnologyId;
};

export function LogoNode({ data }: NodeProps) {
  const nodeData = data as LogoNodeData;
  const { category, technologyId } = nodeData;
  const tech = TECHNOLOGY_MAP[technologyId];
  const categoryMeta = CATEGORY_ORDER.find((c) => c.id === category);
  const mode = useStackStore((s) => s.mode);
  const swapInCategory = useStackStore((s) => s.swapInCategory);
  const removeSlot = useStackStore((s) => s.removeSlot);
  const { rationaleFor } = useCatalog();

  if (!tech || !categoryMeta) {
    return null;
  }

  const alts = alternativesFor(category, mode);
  const canSwap = alts.length > 1;
  const altIndex = alts.findIndex((a) => a.id === technologyId);

  return (
    <motion.div
      className="group/node relative w-[180px] rounded-xl border border-border/70 bg-card p-2.5 shadow-sm ring-1 ring-foreground/5 transition-shadow hover:shadow-md"
      initial={false}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.99 }}
    >
      <Handle
        className="!size-2 !border !border-border !bg-muted"
        position={Position.Left}
        type="target"
      />
      <Handle
        className="!size-2 !border !border-border !bg-muted"
        position={Position.Right}
        type="source"
      />

      <div className="flex items-center gap-2">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-foreground/10"
          style={{ backgroundColor: `#${tech.icon.hex}` }}
        >
          <svg
            aria-hidden="true"
            className="size-5"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d={tech.icon.path}
              fill={tech.icon.hex.toLowerCase() === "111111" ? "white" : "white"}
            />
          </svg>
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
            {categoryMeta.name}
          </span>
          <span className="truncate text-sm font-semibold leading-tight">
            {tech.name}
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1">
        <Button
          aria-label={`Previous ${categoryMeta.name} option`}
          className="size-6"
          disabled={!canSwap}
          onClick={(e) => {
            e.stopPropagation();
            swapInCategory(category, -1);
          }}
          size="icon-xs"
          variant="ghost"
        >
          <ChevronLeftIcon className="size-3" />
        </Button>
        {canSwap ? (
          <Badge
            className="h-5 grow justify-center font-mono text-[10px] tabular-nums"
            variant="outline"
          >
            {altIndex + 1} / {alts.length}
          </Badge>
        ) : (
          <span className="grow" />
        )}
        <Button
          aria-label={`Next ${categoryMeta.name} option`}
          className="size-6"
          disabled={!canSwap}
          onClick={(e) => {
            e.stopPropagation();
            swapInCategory(category, 1);
          }}
          size="icon-xs"
          variant="ghost"
        >
          <ChevronRightIcon className="size-3" />
        </Button>
        <WhyDialog
          categoryName={categoryMeta.name}
          rationale={rationaleFor(technologyId, tech.summary)}
          summary={tech.summary}
          techName={tech.name}
        />
        <Button
          aria-label={`Remove ${tech.name}`}
          className="size-6 text-muted-foreground opacity-0 transition-opacity group-hover/node:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            removeSlot(category);
          }}
          size="icon-xs"
          variant="ghost"
        >
          <XIcon className="size-3" />
        </Button>
      </div>
    </motion.div>
  );
}

function WhyDialog({
  categoryName,
  rationale,
  summary,
  techName,
}: {
  categoryName: string;
  rationale: string;
  summary: string;
  techName: string;
}) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            aria-label={`Why ${techName}?`}
            className="size-6"
            size="icon-xs"
            variant="ghost"
          />
        }
      >
        <HelpCircleIcon className="size-3" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{techName}</DialogTitle>
          <DialogDescription>
            <span className={cn("inline-block text-[10px] tracking-[0.18em] uppercase text-muted-foreground")}>
              {categoryName}
            </span>
            <span className="mt-2 block text-foreground">{summary}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="text-[13px] leading-relaxed text-foreground">
          {rationale}
        </div>
      </DialogContent>
    </Dialog>
  );
}
