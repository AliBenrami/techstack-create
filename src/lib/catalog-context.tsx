"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import { type ResearchCatalog } from "./catalog.server";
import { type TechnologyId } from "./stack-data";

type CatalogShape = ResearchCatalog & {
  rationaleFor: (id: TechnologyId, fallback?: string) => string;
};

const CatalogContext = createContext<CatalogShape | null>(null);

export function CatalogProvider({
  catalog,
  children,
}: {
  catalog: ResearchCatalog;
  children: ReactNode;
}) {
  const value = useMemo<CatalogShape>(() => {
    const byTech = new Map(
      catalog.rationales
        .filter((r) => r.slotLabel === "default")
        .map((r) => [r.technologyId, r.whyMd]),
    );

    return {
      ...catalog,
      rationaleFor: (id, fallback) =>
        byTech.get(id) ?? fallback ?? "(no rationale recorded yet)",
    };
  }, [catalog]);

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

/** Returns the catalog or an empty stub if no provider is mounted (tests). */
export function useCatalog(): CatalogShape {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    return {
      pricingTiers: [],
      compatibility: [],
      optimizations: [],
      rationales: [],
      rationaleFor: (_id: TechnologyId, fallback?: string) => fallback ?? "",
    };
  }
  return ctx;
}
