"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";
import { Breadcrumbs, EmptyState, Rating } from "@/components/ui";
import { discountPercent, formatMoney } from "@/lib/format";

type Tab = "description" | "delivery" | "seller";

export default function ProductPage() {
  const params = useParams<{ id: string | string[] }>();
  const router = useRouter();
  const {
    products,
    catalogLoading,
    currency,
    wishlist,
    compare,
    addToCart,
    toggleWishlist,
    toggleCompare,
  } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<Tab>("description");

  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const product = products.find((item) => item.id === id);

  if (catalogLoading) {
    return <main className="page-shell route-fallback">Loading product…</main>;
  }

  if (!product) {
    return (
      <main className="page-shell">
        <EmptyState
          icon="◇"
          title="Product not found"
          description="This item may have moved. Browse the marketplace to find something similar."
          action={<Link className="btn-primary" href="/shop">Back to shop</Link>}
        />
      </main>
    );
  }

  const saved = wishlist.includes(product.id);
  const comparing = compare.includes(product.id);
  const discount = discountPercent(product.price, product.compareAt);
  const maxQuantity = Math.max(product.stock, 1);
  const isPhysical = !product.kind || product.kind === "physical";
  const kindLabel = product.kind === "digital" ? "Digital product" : product.kind === "service" ? "Service" : "Physical product";
  const related = products
    .filter((item) => item.id !== product.id && (item.category === product.category || item.seller === product.seller))
    .slice(0, 4);

  const selectedProduct = product;

  function add(buyNow = false) {
    addToCart(selectedProduct.id, Math.min(quantity, maxQuantity));
    if (buyNow) router.push("/cart");
  }

  return (
    <main className="page-shell product-page">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: product.category, href: `/shop?category=${encodeURIComponent(product.category)}` },
          { label: product.name },
        ]}
      />

      <section className="product-detail">
        <div className="detail-media">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            loading="eager"
            fetchPriority="high"
          />
          {discount > 0 ? <span className="detail-discount">-{discount}% off</span> : null}
          {product.badges?.length ? <div className="detail-badges">{product.badges.map((badge) => <span key={badge}>{badge}</span>)}</div> : null}
        </div>

        <div className="detail-info">
          <span className="section-kicker">{kindLabel} · {product.category}</span>
          <h1>{product.name}</h1>
          <Rating value={product.rating} count={product.reviewCount} />

          <div className="detail-price">
            <strong>{formatMoney(product.price, currency)}</strong>
            {product.compareAt ? <del>{formatMoney(product.compareAt, currency)}</del> : null}
            {discount > 0 ? <span className="saving-pill">Save {discount}%</span> : null}
          </div>

          <p className="detail-summary">{product.description}</p>

          <div className="detail-stock">
            <span className="stock-dot" />
            {product.stock > 0 ? `${product.stock} available` : "Currently unavailable"}
            <span className="detail-divider">·</span>
            Sold by <strong>{product.seller}</strong>
          </div>

          <div className="detail-buy">
            {isPhysical ? (
              <div className="quantity-picker" aria-label="Quantity">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">−</button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))} aria-label="Increase quantity">+</button>
              </div>
            ) : null}
            <button className="btn-primary detail-add" type="button" onClick={() => add(false)} disabled={product.stock <= 0}>
              {product.kind === "service" ? "Book service" : product.kind === "digital" ? "Add license" : "Add to basket"}
            </button>
            <button className="btn-secondary detail-buy-now" type="button" onClick={() => add(true)} disabled={product.stock <= 0}>
              Buy now
            </button>
          </div>

          <div className="detail-secondary-actions">
            <button type="button" className={saved ? "text-action active" : "text-action"} onClick={() => toggleWishlist(product.id)} aria-pressed={saved}>
              {saved ? "♥ Saved to wishlist" : "♡ Save to wishlist"}
            </button>
            <button type="button" className={comparing ? "text-action active" : "text-action"} onClick={() => toggleCompare(product.id)} aria-pressed={comparing}>
              {comparing ? "⇄ Added to compare" : "⇄ Compare product"}
            </button>
          </div>

          <div className="detail-promises">
            <div><span aria-hidden="true">✓</span><strong>{isPhysical ? "Buyer protection" : "Secure access"}</strong><small>Clear resolution process</small></div>
            <div><span aria-hidden="true">◇</span><strong>Trusted seller</strong><small>Rated {product.sellerRating.toFixed(1)} / 5</small></div>
            <div><span aria-hidden="true">↗</span><strong>{isPhysical ? "Tracked delivery" : "Instant confirmation"}</strong><small>Updates in your account</small></div>
          </div>
        </div>
      </section>

      <section className="detail-tabs">
        <div className="tab-list" role="tablist" aria-label="Product information">
          <button type="button" role="tab" aria-selected={tab === "description"} className={tab === "description" ? "active" : ""} onClick={() => setTab("description")}>Description</button>
          <button type="button" role="tab" aria-selected={tab === "delivery"} className={tab === "delivery" ? "active" : ""} onClick={() => setTab("delivery")}>{isPhysical ? "Delivery & returns" : "Access & delivery"}</button>
          <button type="button" role="tab" aria-selected={tab === "seller"} className={tab === "seller" ? "active" : ""} onClick={() => setTab("seller")}>Seller</button>
        </div>
        <div className="tab-panel" role="tabpanel">
          {tab === "description" ? (
            <div>
              <p>{product.description}</p>
              <ul className="spec-list">
                <li><span>Category</span><strong>{product.category}</strong></li>
                <li><span>Format</span><strong>{kindLabel}</strong></li>
                <li><span>Seller</span><strong>{product.seller}</strong></li>
                <li><span>Availability</span><strong>{product.stock} units</strong></li>
              </ul>
            </div>
          ) : null}
          {tab === "delivery" ? (
            <div>
              <p>{isPhysical ? "Delivery options and tracking are confirmed after checkout. Estimated fees are shown before you place an order." : "Digital licenses and service bookings are confirmed after your order is verified. Delivery details appear in your account."}</p>
              <p>Returns and disputes follow the NOVAMART buyer-protection process. No payment or refund is executed automatically without your confirmation.</p>
            </div>
          ) : null}
          {tab === "seller" ? (
            <div>
              <p><strong>{product.seller}</strong> is a marketplace seller on NOVAMART.</p>
              <p>Seller rating: <Rating value={product.sellerRating} /> · Verified storefront · Response and fulfillment metrics are shown in the seller hub.</p>
            </div>
          ) : null}
        </div>
      </section>

      {related.length ? (
        <section className="related-section">
          <div className="section-heading">
            <div><span className="section-kicker">YOU MAY ALSO LIKE</span><h2>More from this category</h2></div>
            <Link href="/shop">View all <span>→</span></Link>
          </div>
          <div className="product-grid four-up">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      ) : null}
    </main>
  );
}
