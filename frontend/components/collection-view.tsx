"use client";

import Link from "next/link";
import { ProductCard } from "./product-card";
import { useStore } from "./store-provider";
import { EmptyState, PageIntro } from "./ui";

export function CollectionView({
  kind,
  eyebrow,
  title,
  description,
  note,
}: {
  kind: "digital" | "service";
  eyebrow: string;
  title: string;
  description: string;
  note: string;
}) {
  const { products, catalogLoading } = useStore();
  const items = products.filter((product) => product.kind === kind);

  return (
    <main className="page-shell">
      <PageIntro eyebrow={eyebrow} title={title} description={description} action={<span className="result-count">{items.length} listings</span>} />
      <div className={`collection-note kind-${kind}`}>
        <span aria-hidden="true">{kind === "digital" ? "◇" : "✦"}</span>
        <p>{note}</p>
        <Link href="/assistant">Ask NOVA to shortlist options →</Link>
      </div>
      {catalogLoading ? (
        <div className="product-grid">{[1, 2, 3].map((item) => <div className="skeleton-card" key={item} />)}</div>
      ) : items.length ? (
        <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <EmptyState title="No listings yet" description="This catalog is being prepared. Check back soon or ask NOVA for alternatives." action={<Link className="btn-primary" href="/shop">Browse all products</Link>} />
      )}
    </main>
  );
}
