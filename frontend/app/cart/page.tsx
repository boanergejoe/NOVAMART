"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { EmptyState, PageIntro } from "@/components/ui";
import { formatMoney } from "@/lib/format";

export default function CartPage() {
  const { cartLines, cartCount, cartSubtotal, currency, updateQuantity, removeFromCart, clearCart } = useStore();
  const hasPhysical = cartLines.some((line) => !line.product.kind || line.product.kind === "physical");
  const delivery = hasPhysical ? 2500 : 0;

  return (
    <main className="page-shell cart-page">
      <PageIntro
        eyebrow="YOUR BASKET"
        title="Shopping basket"
        description="Review your items before checkout. Quantities and totals update instantly."
        action={cartCount > 0 ? <button type="button" className="text-action" onClick={clearCart}>Clear basket</button> : undefined}
      />

      {cartLines.length === 0 ? (
        <EmptyState
          icon="♢"
          title="Your basket is empty"
          description="Add products from the marketplace or let NOVA prepare a shopping plan."
          action={<Link className="btn-primary" href="/shop">Explore products</Link>}
        />
      ) : (
        <div className="cart-layout">
          <section className="cart-lines">
            {cartLines.map((line) => (
              <article className="cart-line" key={line.productId}>
                <Link className="cart-line-media" href={`/product/${line.productId}`}>
                  <Image src={line.product.imageUrl} alt={line.product.name} fill sizes="120px" />
                </Link>
                <div className="cart-line-info">
                  <small>{line.product.category}</small>
                  <h3><Link href={`/product/${line.productId}`}>{line.product.name}</Link></h3>
                  <p>Sold by {line.product.seller}</p>
                  <span className="cart-line-kind">
                    {line.product.kind === "digital" ? "Instant digital license" : line.product.kind === "service" ? "Booked service" : "Physical goods"}
                  </span>
                </div>
                <div className="cart-line-controls">
                  {!line.product.kind || line.product.kind === "physical" ? (
                    <div className="quantity-picker small" aria-label={`Quantity for ${line.product.name}`}>
                      <button type="button" onClick={() => updateQuantity(line.productId, line.quantity - 1)} aria-label="Decrease quantity">−</button>
                      <span>{line.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(line.productId, Math.min(line.quantity + 1, Math.max(line.product.stock, 1)))} aria-label="Increase quantity">+</button>
                    </div>
                  ) : <span className="single-unit">1 item</span>}
                  <button type="button" className="text-action danger" onClick={() => removeFromCart(line.productId)}>Remove</button>
                </div>
                <strong className="cart-line-price">{formatMoney(line.product.price * line.quantity, currency)}</strong>
              </article>
            ))}
          </section>

          <aside className="order-summary">
            <h2>Order summary</h2>
            <dl>
              <div><dt>Subtotal ({cartCount} items)</dt><dd>{formatMoney(cartSubtotal, currency)}</dd></div>
              <div><dt>Estimated delivery</dt><dd>{delivery ? formatMoney(delivery, currency) : "Included"}</dd></div>
              <div><dt>Payment processing</dt><dd>Confirmed at checkout</dd></div>
            </dl>
            <div className="summary-total"><span>Estimated total</span><strong>{formatMoney(cartSubtotal + delivery, currency)}</strong></div>
            <Link className="btn-primary full" href="/checkout">Continue to checkout</Link>
            <Link className="btn-secondary full" href="/shop">Keep shopping</Link>
            <p className="summary-note">Prices shown for preview. Final total is confirmed by the payment provider before any charge.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
