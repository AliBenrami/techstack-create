import { TechStackStudio } from "@/components/tech-stack-studio";
import { loadResearchCatalog } from "@/lib/catalog.server";

export const dynamic = "force-dynamic";

export default async function Home() {
  let catalog;
  try {
    catalog = await loadResearchCatalog();
  } catch (error) {
    console.error("Failed to load research catalog from DB", error);
    catalog = {
      pricingTiers: [],
      compatibility: [],
      optimizations: [],
      rationales: [],
    };
  }

  return <TechStackStudio catalog={catalog} />;
}
