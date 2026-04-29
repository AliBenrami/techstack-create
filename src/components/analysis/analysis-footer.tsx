"use client";

import {
  ChartLineIcon,
  CoinsIcon,
  GaugeIcon,
  TrendingUpIcon,
  Users2Icon,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useCatalog } from "@/lib/catalog-context";
import {
  costAtN,
  costSeries,
  efficiencyScore,
  performanceScore,
  techBurden,
} from "@/lib/scoring";
import { useStackStore } from "@/lib/stack-store";
import { cn } from "@/lib/utils";

const LOG_MIN = 1; // 10^1 = 10
const LOG_MAX = 7; // 10^7 = 10M

const formatNumber = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}K`;
  return `${Math.round(n)}`;
};

const formatUsd = (n: number) => {
  if (n === 0) return "Free";
  if (n < 1) return `$${n.toFixed(2)}`;
  if (n < 100) return `$${n.toFixed(1)}`;
  return `$${formatNumber(n)}`;
};

export function AnalysisFooter() {
  const slots = useStackStore((s) => s.slots);
  const catalog = useCatalog();
  const [logScale, setLogScale] = useState(3); // default 1k MAU

  const mau = Math.round(Math.pow(10, logScale));

  const cost = useMemo(
    () => costAtN(slots, catalog, { mau }),
    [slots, catalog, mau],
  );
  const perf = useMemo(
    () => performanceScore(slots, catalog, { mau }),
    [slots, catalog, mau],
  );
  const eff = useMemo(() => efficiencyScore(perf, cost), [perf, cost]);
  const burden = useMemo(() => techBurden(slots), [slots]);
  const series = useMemo(
    () => costSeries(slots, catalog, { points: 48 }),
    [slots, catalog],
  );

  const allFreeUntil = cost.freeUntilMau;
  const isCurrentlyFree = cost.monthlyUsd <= 0.0001;

  const breakdown = useMemo(
    () => [...cost.total].sort((a, b) => b.monthlyUsd - a.monthlyUsd),
    [cost.total],
  );

  return (
    <Card className="overflow-hidden">
      <CardContent className="flex flex-col gap-4 pt-4">
        <header className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5">
            <GaugeIcon className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-muted-foreground">
              Cost & performance
            </span>
          </span>
          <Badge className="ml-auto h-5 text-[10px]" variant="outline">
            {slots.length} {slots.length === 1 ? "service" : "services"}
          </Badge>
        </header>

        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Slider + scores column */}
          <div className="flex flex-col gap-3">
            <SliderBlock
              allFreeUntil={allFreeUntil}
              logScale={logScale}
              mau={mau}
              onLogScaleChange={setLogScale}
            />

            <ScoreGauges
              burden={burden.score}
              cost={cost.monthlyUsd}
              efficiency={eff.score}
              performance={perf.score}
              isFree={isCurrentlyFree}
            />
          </div>

          {/* Cost-vs-N chart */}
          <div className="flex flex-col gap-3">
            <CostChart
              data={series}
              mau={mau}
              freeUntilMau={allFreeUntil}
            />

            <CostBreakdown breakdown={breakdown} />
          </div>
        </div>

        {perf.warnings.length > 0 ? (
          <div className="rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs leading-relaxed">
            <span className="font-semibold">Watch-outs at {formatNumber(mau)} MAU:</span>
            <ul className="mt-1 list-disc pl-4 text-muted-foreground">
              {perf.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function SliderBlock({
  allFreeUntil,
  logScale,
  mau,
  onLogScaleChange,
}: {
  allFreeUntil: number;
  logScale: number;
  mau: number;
  onLogScaleChange: (v: number) => void;
}) {
  const allFreeLog = Number.isFinite(allFreeUntil)
    ? Math.max(LOG_MIN, Math.min(LOG_MAX, Math.log10(Math.max(allFreeUntil, 1))))
    : LOG_MAX;
  const allFreePct = ((allFreeLog - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border/60 bg-card/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <Users2Icon className="size-3.5 text-muted-foreground" />
          <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-muted-foreground">
            Monthly users
          </span>
        </span>
        <Input
          aria-label="Monthly active users"
          className="h-7 w-24 text-right font-mono text-xs tabular-nums"
          inputMode="numeric"
          onChange={(e) => {
            const n = Number(e.target.value.replace(/[^0-9]/g, ""));
            if (!Number.isFinite(n) || n <= 0) return;
            onLogScaleChange(
              Math.max(LOG_MIN, Math.min(LOG_MAX, Math.log10(n))),
            );
          }}
          value={mau}
        />
      </div>

      <div className="relative pt-1.5 pb-1">
        {Number.isFinite(allFreeUntil) && allFreePct < 99 ? (
          <div
            className="pointer-events-none absolute top-1.5 bottom-1 z-10 w-px bg-emerald-500/70"
            style={{ left: `${allFreePct}%` }}
            title={`Stack stays fully free until ~${formatNumber(allFreeUntil)} MAU`}
          />
        ) : null}
        <Slider
          max={LOG_MAX}
          min={LOG_MIN}
          onValueChange={(value) => {
            if (Array.isArray(value) && typeof value[0] === "number") {
              onLogScaleChange(value[0]);
            }
          }}
          step={0.1}
          value={[logScale]}
        />
        <div className="mt-1 flex justify-between text-[9px] text-muted-foreground">
          <span>10</span>
          <span>1K</span>
          <span>100K</span>
          <span>10M</span>
        </div>
      </div>

      {Number.isFinite(allFreeUntil) && allFreeUntil >= 10 ? (
        <p className="text-[10px] leading-snug text-emerald-600 dark:text-emerald-400">
          ✓ Free until ~{formatNumber(allFreeUntil)} MAU
        </p>
      ) : !Number.isFinite(allFreeUntil) ? (
        <p className="text-[10px] leading-snug text-muted-foreground">
          Cost scales with users; no fixed free-tier ceiling.
        </p>
      ) : (
        <p className="text-[10px] leading-snug text-amber-600 dark:text-amber-400">
          One service charges from the first user. Check the breakdown.
        </p>
      )}
    </div>
  );
}

function ScoreGauges({
  burden,
  cost,
  efficiency,
  performance,
  isFree,
}: {
  burden: number;
  cost: number;
  efficiency: number;
  performance: number;
  isFree: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Gauge
        accent="emerald"
        icon={<CoinsIcon className="size-3.5" />}
        label="Cost"
        value={isFree ? "Free" : formatUsd(cost) + "/mo"}
        bar={cost === 0 ? 0 : Math.min(100, Math.log10(cost + 1) * 25)}
        invert
      />
      <Gauge
        accent="sky"
        icon={<GaugeIcon className="size-3.5" />}
        label="Performance"
        value={`${Math.round(performance)}`}
        bar={performance}
      />
      <Gauge
        accent="violet"
        icon={<TrendingUpIcon className="size-3.5" />}
        label="Efficiency"
        value={`${Math.round(efficiency)}`}
        bar={efficiency}
      />
      <Gauge
        accent="amber"
        icon={<ChartLineIcon className="size-3.5" />}
        label="Tech burden"
        value={`${Math.round(burden)}`}
        bar={burden}
        invert
      />
    </div>
  );
}

function Gauge({
  accent,
  icon,
  label,
  value,
  bar,
  invert,
}: {
  accent: "emerald" | "sky" | "violet" | "amber";
  icon: React.ReactNode;
  label: string;
  value: string;
  bar: number;
  invert?: boolean;
}) {
  const bgClass = {
    emerald: "bg-emerald-500",
    sky: "bg-sky-500",
    violet: "bg-violet-500",
    amber: "bg-amber-500",
  }[accent];

  const dotClass = {
    emerald: "text-emerald-600 dark:text-emerald-400",
    sky: "text-sky-600 dark:text-sky-400",
    violet: "text-violet-600 dark:text-violet-400",
    amber: "text-amber-600 dark:text-amber-400",
  }[accent];

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border/60 bg-card/40 p-2.5">
      <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
        <span className={cn("flex items-center gap-1", dotClass)}>
          {icon}
          {label}
        </span>
      </div>
      <div className="text-base font-semibold leading-none tabular-nums">
        {value}
      </div>
      <div className="relative h-1.5 overflow-hidden rounded-full bg-muted/50">
        <div
          className={cn("absolute inset-y-0 left-0 transition-all", bgClass)}
          style={{
            width: `${Math.max(2, Math.min(100, invert ? 100 - bar : bar))}%`,
          }}
        />
      </div>
    </div>
  );
}

function CostChart({
  data,
  mau,
  freeUntilMau,
}: {
  data: Array<{ mau: number; cost: number }>;
  mau: number;
  freeUntilMau: number;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-lg border border-border/60 bg-card/40 text-[11px] text-muted-foreground">
        Add a service to see cost vs. users.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border/60 bg-card/40 p-2.5">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-muted-foreground">
          Cost vs users
        </span>
        <span className="text-[10px] tabular-nums text-muted-foreground">
          log scale
        </span>
      </div>
      <ResponsiveContainer height={140} width="100%">
        <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="costFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-border)" strokeOpacity={0.4} vertical={false} />
          <XAxis
            dataKey="mau"
            scale="log"
            domain={["dataMin", "dataMax"]}
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 9 }}
            tickFormatter={(v) => formatNumber(v as number)}
            axisLine={{ stroke: "var(--color-border)" }}
            tickLine={false}
            type="number"
          />
          <YAxis
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 9 }}
            tickFormatter={(v) => formatUsd(v as number)}
            axisLine={{ stroke: "var(--color-border)" }}
            tickLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-popover)",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              fontSize: 11,
            }}
            formatter={(value) => [formatUsd(value as number), "Cost"]}
            labelFormatter={(label) => `${formatNumber(label as number)} MAU`}
          />
          <Area
            dataKey="cost"
            fill="url(#costFill)"
            stroke="var(--color-primary)"
            strokeWidth={1.5}
            type="monotone"
          />
          <ReferenceLine
            x={mau}
            stroke="var(--color-foreground)"
            strokeOpacity={0.3}
            strokeDasharray="3 3"
          />
          {Number.isFinite(freeUntilMau) && freeUntilMau > 1 ? (
            <ReferenceLine
              x={freeUntilMau}
              stroke="var(--color-emerald-500, #10b981)"
              strokeWidth={1.25}
              label={{
                value: "free →",
                fill: "rgb(16 185 129)",
                fontSize: 9,
                position: "insideTopLeft",
              }}
            />
          ) : null}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function CostBreakdown({
  breakdown,
}: {
  breakdown: ReturnType<typeof costAtN>["total"];
}) {
  if (breakdown.length === 0) return null;

  const billed = breakdown.filter((row) => row.monthlyUsd > 0.0001);
  const free = breakdown.filter((row) => row.monthlyUsd <= 0.0001);

  return (
    <div className="rounded-lg border border-border/60 bg-card/40 p-2.5">
      <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.16em] uppercase text-muted-foreground">
        Per-service cost
      </span>
      <div className="grid gap-0.5 text-[11px]">
        {billed.length === 0 ? (
          <div className="text-muted-foreground">
            All services within free tiers.
          </div>
        ) : (
          billed.map((row) => (
            <div className="flex items-center justify-between" key={row.technologyId}>
              <span className="truncate">
                {row.technologyName}
                {row.tierName ? (
                  <span className="ml-1 text-muted-foreground">
                    · {row.tierName}
                  </span>
                ) : null}
              </span>
              <span className="font-mono tabular-nums text-foreground">
                {formatUsd(row.monthlyUsd)}
              </span>
            </div>
          ))
        )}
        {free.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1 border-t border-border/40 pt-1.5">
            <span className="text-[10px] text-muted-foreground">Free:</span>
            {free.map((row) => (
              <span
                className="text-[10px] text-muted-foreground/80"
                key={row.technologyId}
              >
                {row.technologyName}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
