"use client";

import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { PageIntro } from "@/components/ui";
import { categories, productCountByCategory } from "@/lib/catalog";

export default function CategoriesPage() {
  const { products } = useStore();
  const counts = productCountByCategory(products);

  return (
    <main className="page-shell">
      <PageIntro eyebrow="DISCOVERY" title="Categories" description="Explore the marketplace by what you need. Every category opens a filtered catalog." />
      <div className="category-grid category-hub">
        {categories.map((category) => (
          <Link className="category-card" href={`/shop?category=${encodeURIComponent(category.name)}`} key={category.name}>
            <div className={`category-art ${category.style}`}><span className="device">{category.icon}</span></div>
            <strong>{category.name}</strong>
            <small>{counts.get(category.name) ?? 0} products</small>
          </Link>
        ))}
      </div>
      <div className="category-help">
        <span aria-hidden="true">✦</span>
        <div><strong>Not sure where to start?</strong><p>Describe your goal and budget. NOVA will build a shortlist across categories.</p></div>
        <Link className="btn-secondary" href="/assistant">Ask NOVA</Link>
      </div>
    </main>
  );
}
