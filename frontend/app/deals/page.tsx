import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";

export const metadata: Metadata = {
  title: "Deals — NOVAMART",
  description: "Discounted products and bundles from across the NOVAMART marketplace.",
};

export default function DealsPage() {
  return (
    <Suspense fallback={<div className="page-shell route-fallback">Loading deals…</div>}>
      <CatalogView dealsOnly basePath="/deals" />
    </Suspense>
  );
}
