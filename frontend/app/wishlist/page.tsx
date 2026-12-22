"use client";

import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";
import { EmptyState, PageIntro } from "@/components/ui";

export default function WishlistPage() {
  const { products, wishlist, compare } = useStore();
  const saved = products.filter((product) => wishlist.includes(product.id));

  return (
    <main className="page-shell">
      <PageIntro
        eyebrow="SAVED ITEMS"
        title="Your wishlist"
        description="Keep favourites close and compare them before you buy."
        action={<Link className="btn-secondary" href="/compare">Compare {compare.length ? `(${compare.length})` : "products"}</Link>}
      />
      {saved.length ? (
        <div className="product-grid">{saved.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      ) : (
        <EmptyState icon="♡" title="Nothing saved yet" description="Tap the heart on any product to add it to your wishlist." action={<Link className="btn-primary" href="/shop">Find favourites</Link>} />
      )}
    </main>
  );
}
