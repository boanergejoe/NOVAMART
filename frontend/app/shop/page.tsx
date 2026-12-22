import { Suspense } from "react";
import { CatalogView } from "@/components/catalog-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop the marketplace — NOVAMART",
  description: "Search, filter and compare products from verified NOVAMART sellers.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="page-shell route-fallback">Loading the marketplace…</div>}>
      <CatalogView />
    </Suspense>
  );
}
