"use client";

import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  type Node,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { CopyIcon, RouteIcon } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TECHNOLOGY_MAP } from "@/lib/stack-data";
import { useStackStore } from "@/lib/stack-store";
import { cn } from "@/lib/utils";

import { buildEdges, buildMermaid, nodeIdFor, positionFor } from "./edges";
import { LogoNode } from "./logo-node";

const nodeTypes: NodeTypes = {
  logo: LogoNode,
};

export function StackCanvas({ className }: { className?: string }) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="flex flex-col gap-0 p-0">
        <ReactFlowProvider>
          <CanvasInner />
        </ReactFlowProvider>
      </CardContent>
    </Card>
  );
}

function CanvasInner() {
  const slots = useStackStore((s) => s.slots);
  const mode = useStackStore((s) => s.mode);

  const initialNodes = useMemo<Node[]>(() => slotsToNodes(slots), [slots]);
  const initialEdges = useMemo(() => buildEdges(slots), [slots]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // When the slots change (e.g., preset applied or swap arrow used), keep
  // existing positions for slots already on the canvas, and place new ones at
  // their default canonical position.
  useEffect(() => {
    setNodes((current) => {
      const byId = new Map(current.map((n) => [n.id, n] as const));
      return slots.map((slot) => {
        const id = nodeIdFor(slot.category);
        const existing = byId.get(id);
        return {
          id,
          type: "logo",
          position: existing?.position ?? positionFor(slot.category),
          data: {
            category: slot.category,
            technologyId: slot.technologyId,
          },
          draggable: true,
          deletable: false,
        };
      });
    });
    setEdges(buildEdges(slots));
  }, [setEdges, setNodes, slots]);

  const handleCopyMermaid = useCallback(async () => {
    const mermaid = buildMermaid(slots, TECHNOLOGY_MAP);
    try {
      await navigator.clipboard.writeText(mermaid);
      toast.success("Mermaid diagram copied", {
        description: "Paste into any Mermaid renderer (Notion, GitHub, etc).",
      });
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }, [slots]);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <RouteIcon className="size-3.5 text-muted-foreground" />
          <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-muted-foreground">
            Stack canvas
          </span>
          <Badge className="h-5 text-[10px]" variant="secondary">
            {slots.length} {slots.length === 1 ? "node" : "nodes"}
          </Badge>
          <Badge className="h-5 text-[10px]" variant="outline">
            {mode}
          </Badge>
        </div>
        <Button
          disabled={slots.length === 0}
          onClick={handleCopyMermaid}
          size="sm"
          variant="outline"
        >
          <CopyIcon />
          Copy as Mermaid
        </Button>
      </div>

      <div className="relative h-[520px] w-full bg-[radial-gradient(circle_at_1px_1px,theme(colors.foreground/8%)_1px,transparent_0)] [background-size:20px_20px]">
        {slots.length === 0 ? (
          <EmptyState />
        ) : (
          <ReactFlow
            edges={edges}
            fitView
            fitViewOptions={{ padding: 0.25, maxZoom: 1.1 }}
            minZoom={0.4}
            maxZoom={1.5}
            nodes={nodes}
            nodeTypes={nodeTypes}
            onEdgesChange={onEdgesChange}
            onNodesChange={onNodesChange}
            panOnScroll
            proOptions={{ hideAttribution: true }}
            zoomOnDoubleClick={false}
          >
            <Background color="var(--color-border)" gap={20} size={1} />
            <Controls
              className="!shadow-none [&>button]:!border-border [&>button]:!bg-card [&>button]:!text-foreground"
              showInteractive={false}
            />
            <MiniMap
              className="!bg-card/80 !ring-1 !ring-border"
              maskColor="rgba(0,0,0,0.1)"
              nodeColor="var(--color-primary)"
              pannable
              zoomable
            />
          </ReactFlow>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
      <span className="text-[11px] tracking-[0.18em] uppercase text-muted-foreground">
        Empty canvas
      </span>
      <p className="max-w-sm text-sm text-foreground">
        Pick a preset on the left, or ask the AI assistant for a stack to populate
        nodes here.
      </p>
    </div>
  );
}

function slotsToNodes(slots: Array<{ category: string; technologyId: string }>): Node[] {
  return slots.map((slot) => ({
    id: nodeIdFor(slot.category as Parameters<typeof nodeIdFor>[0]),
    type: "logo",
    position: positionFor(slot.category as Parameters<typeof positionFor>[0]),
    data: {
      category: slot.category,
      technologyId: slot.technologyId,
    },
    draggable: true,
    deletable: false,
  }));
}
