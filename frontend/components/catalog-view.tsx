"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { productCountByCategory } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { ProductCard } from "./product-card";
import { useStore } from "./store-provider";
import { EmptyState, PageIntro } from "./ui";

type Sort = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export function CatalogView({
  dealsOnly = false,
  basePath = "/shop",
}: {
  dealsOnly?: boolean;
  basePath?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, catalogLoading, currency } = useStore();
  const activeQuery = searchParams.get("q") ?? "";
  const activeCategory = searchParams.get("category") ?? "All";
  const [draftQuery, setDraftQuery] = useState(activeQuery);
  const [sort, setSort] = useState<Sort>("featured");
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);

  const counts = useMemo(() => productCountByCategory(products), [products]);
  const categoriesList = useMemo(
    () => ["All", ...Array.from(new Set([...counts.keys(), "Digital products", "Professional services"]))],
    [counts],
  );

  const filtered = useMemo(() => {
    const needle = activeQuery.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesQuery =
        !needle ||
        `${product.name} ${product.description} ${product.category} ${product.seller}`.toLowerCase().includes(needle);
      const matchesCategory = activeCategory === "All" || product.category === activeCategory;
      const matchesPrice = maxPrice === null || product.price <= maxPrice;
      const matchesStock = !inStockOnly || product.stock > 0;
      const matchesDeal = !dealsOnly || Boolean(product.compareAt && product.compareAt > product.price);
      return matchesQuery && matchesCategory && matchesPrice && matchesStock && matchesDeal;
    });
    return result.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "newest") return b.id.localeCompare(a.id);
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, activeQuery, activeCategory, maxPrice, inStockOnly, dealsOnly, sort]);

  function pushFilters(next: { q?: string; category?: string }) {
    const params = new URLSearchParams(searchParams.toString());
    if (next.q !== undefined) {
      if (next.q) params.set("q", next.q);
      else params.delete("q");
    }
    if (next.category !== undefined) {
      if (next.category !== "All") params.set("category", next.category);
      else params.delete("category");
    }
    const hasParams = Array.from(params.keys()).length > 0;
    router.replace(`${basePath}${hasParams ? `?${params.toString()}` : ""}`, { scroll: false });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    pushFilters({ q: draftQuery.trim(), category: activeCategory });
  }

  return (
    <main className="page-shell marketplace-page">
      <PageIntro
        eyebrow={dealsOnly ? "LIMITED OFFERS" : "MARKETPLACE"}
        title={dealsOnly ? "Deals worth a look" : "Discover products"}
        description={dealsOnly ? "Price drops and bundles selected from across the catalog." : "Search, filter and compare products from verified sellers."}
        action={<span className="result-count">{filtered.length} results</span>}
      />

      <div className="catalog-layout">
        <aside className="filters-panel" aria-label="Product filters">
          <form onSubmit={submit} className="filter-search">
            <label htmlFor="catalog-search">Search</label>
            <div className="input-with-icon">
              <span aria-hidden="true">⌕</span>
              <input id="catalog-search" key={activeQuery} type="search" defaultValue={activeQuery} onChange={(event) => setDraftQuery(event.target.value)} placeholder="What are you looking for?" />
            </div>
            <button type="submit">Apply search</button>
          </form>

          <div className="filter-group">
            <h3>Category</h3>
            <div className="filter-chips">
              {categoriesList.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={activeCategory === item ? "active" : ""}
                  onClick={() => pushFilters({ category: item })}
                >
                  {item} <small>{item === "All" ? products.length : (counts.get(item) ?? 0)}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Maximum price</h3>
            <input
              type="range"
              min={0}
              max={1000000}
              step={10000}
              value={maxPrice ?? 1000000}
              onChange={(event) => setMaxPrice(Number(event.target.value) >= 1000000 ? null : Number(event.target.value))}
              aria-label="Maximum price"
            />
            <span className="filter-value">{maxPrice === null ? "Any price" : `Up to ${formatMoney(maxPrice, currency)}`}</span>
          </div>

          <div className="filter-group">
            <label className="checkbox-row">
              <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
              In stock only
            </label>
            {dealsOnly ? <p className="filter-hint">Showing discounted items only.</p> : null}
          </div>

          <div className="filter-support">
            <span aria-hidden="true">✦</span>
            <div>
              <strong>Need help deciding?</strong>
              <p>Ask NOVA to compare options within your budget.</p>
              <Link href="/assistant">Open assistant →</Link>
            </div>
          </div>
        </aside>

        <section className="catalog-results">
          <div className="results-toolbar">
            <p>Showing <strong>{filtered.length}</strong> of {products.length} products</p>
            <label>
              Sort by
              <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="rating">Top rated</option>
                <option value="newest">Newest</option>
              </select>
            </label>
          </div>

          {catalogLoading ? (
            <div className="product-grid">
              {[1, 2, 3, 4, 5, 6].map((item) => <div className="skeleton-card" key={item} />)}
            </div>
          ) : filtered.length ? (
            <div className="product-grid">
              {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <EmptyState
              title="No products found"
              description="Try a different search term, category or price range."
              action={<button type="button" className="btn-primary" onClick={() => { setMaxPrice(null); setInStockOnly(false); pushFilters({ q: "", category: "All" }); }}>Clear filters</button>}
            />
          )}
        </section>
      </div>
    </main>
  );
}
