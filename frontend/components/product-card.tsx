"use client";

import Image from "next/image";
import Link from "next/link";
import { discountPercent, formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useStore } from "./store-provider";
import { Rating } from "./ui";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { currency, wishlist, compare, toggleWishlist, toggleCompare, addToCart } = useStore();
  const saved = wishlist.includes(product.id);
  const comparing = compare.includes(product.id);
  const discount = discountPercent(product.price, product.compareAt);

  return (
    <article className="product-card marketplace-card">
      <div className="card-actions">
        <button
          className={`heart ${saved ? "saved" : ""}`}
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
        >
          {saved ? "♥" : "♡"}
        </button>
        <button
          className={`compare-toggle ${comparing ? "selected" : ""}`}
          type="button"
          onClick={() => toggleCompare(product.id)}
          aria-label={comparing ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
          aria-pressed={comparing}
        >
          ⇄
        </button>
      </div>
      {discount > 0 ? <span className="discount">-{discount}%</span> : null}
      {product.badges?.[0] ? <span className="card-badge">{product.badges[0]}</span> : null}
      <Link href={`/product/${product.id}`} className="card-media" aria-label={`View ${product.name}`}>
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
        />
      </Link>
      <div className="product-meta">
        <small>{product.category}</small>
        <h3><Link href={`/product/${product.id}`}>{product.name}</Link></h3>
        <Rating value={product.rating} count={product.reviewCount} />
        <div className="card-price">
          <strong>{formatMoney(product.price, currency)}</strong>
          {product.compareAt ? <del>{formatMoney(product.compareAt, currency)}</del> : null}
        </div>
        <button className="card-add" type="button" onClick={() => addToCart(product.id)}>
          {product.kind === "service" ? "Book service" : product.kind === "digital" ? "Add license" : "Add to basket"}
        </button>
      </div>
    </article>
  );
}
