"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useStore } from "@/components/store-provider";
import { EmptyState, PageIntro, Rating } from "@/components/ui";
import { formatMoney } from "@/lib/format";

export default function ComparePage() {
  const { products, compare, currency, addToCart, toggleCompare } = useStore();
  const selected = compare.map((id) => products.find((product) => product.id === id)).filter((product) => product !== undefined);

  if (selected.length === 0) {
    return (
      <main className="page-shell">
        <PageIntro eyebrow="DECISION SUPPORT" title="Compare products" description="Select up to four products to see their details side by side." />
        <EmptyState icon="⇄" title="No products selected" description="Use the compare button on product cards to build a side-by-side view." action={<Link className="btn-primary" href="/shop">Browse products</Link>} />
      </main>
    );
  }

  const rows: Array<{ label: string; render: (product: (typeof selected)[number]) => ReactNode }> = [
    { label: "Price", render: (product) => <strong>{formatMoney(product.price, currency)}</strong> },
    { label: "Rating", render: (product) => <Rating value={product.rating} count={product.reviewCount} /> },
    { label: "Category", render: (product) => product.category },
    { label: "Seller", render: (product) => `${product.seller} (${product.sellerRating.toFixed(1)})` },
    { label: "Availability", render: (product) => `${product.stock} units` },
    { label: "Highlights", render: (product) => product.badges?.join(", ") || "—" },
  ];

  return (
    <main className="page-shell compare-page">
      <PageIntro eyebrow="DECISION SUPPORT" title="Compare products" description={`${selected.length} of 4 products selected.`} action={<button type="button" className="text-action" onClick={() => selected.forEach((product) => toggleCompare(product.id))}>Clear comparison</button>} />
      <div className="compare-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <th scope="col">Details</th>
              {selected.map((product) => (
                <th scope="col" key={product.id}>
                  <div className="compare-product">
                    <div className="compare-media"><Image src={product.imageUrl} alt={product.name} fill sizes="140px" /></div>
                    <Link href={`/product/${product.id}`}>{product.name}</Link>
                    <button type="button" className="text-action" onClick={() => toggleCompare(product.id)}>Remove</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {selected.map((product) => <td key={product.id}>{row.render(product)}</td>)}
              </tr>
            ))}
            <tr>
              <th scope="row">Action</th>
              {selected.map((product) => (
                <td key={product.id}><button type="button" className="btn-primary small" onClick={() => addToCart(product.id)}>Add to basket</button></td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
