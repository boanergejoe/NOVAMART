"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { EmptyState, PageIntro } from "@/components/ui";
import { useStore } from "@/components/store-provider";
import { formatMoney, paymentMethodLabels } from "@/lib/format";
import type { PaymentMethod, ShippingAddress } from "@/lib/types";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const paymentOptions: Array<{ id: PaymentMethod; icon: string; description: string }> = [
  { id: "mtn-momo", icon: "◉", description: "Pay from your MTN Mobile Money wallet." },
  { id: "airtel-money", icon: "◎", description: "Pay from your Airtel Money wallet." },
  { id: "card", icon: "▤", description: "Visa or Mastercard handled by a secure provider." },
  { id: "bank", icon: "▥", description: "Bank transfer details after confirmation." },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cartLines, cartCount, cartSubtotal, currency, placeOrder } = useStore();
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "Rwanda",
    note: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("mtn-momo");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const hasPhysical = cartLines.some((line) => !line.product.kind || line.product.kind === "physical");
  const delivery = hasPhysical ? 2500 : 0;
  const total = cartSubtotal + delivery;

  function update(field: keyof ShippingAddress, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!agreed) {
      setError("Please confirm you have reviewed your order before placing it.");
      return;
    }
    const liveItems = cartLines
      .filter((line) => !/^\d+$/.test(line.productId) && !line.productId.startsWith("digital-") && !line.productId.startsWith("service-"))
      .map((line) => ({ productId: line.productId, quantity: line.quantity }));
    const order = placeOrder({ address, paymentMethod, delivery });
    if (!order) {
      setError("Your basket is empty. Add items before placing an order.");
      return;
    }
    if (liveItems.length > 0) {
      void fetch(`${apiUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: address.fullName,
          customerEmail: address.email,
          paymentMethod,
          delivery,
          items: liveItems,
        }),
      }).catch(() => undefined);
    }
    setError("");
    router.push("/orders");
  }

  if (cartLines.length === 0) {
    return (
      <main className="page-shell">
        <EmptyState
          icon="◇"
          title="Nothing to check out"
          description="Your basket is empty. Browse the marketplace first."
          action={<Link className="btn-primary" href="/shop">Start shopping</Link>}
        />
      </main>
    );
  }

  return (
    <main className="page-shell checkout-page">
      <PageIntro eyebrow="SECURE CHECKOUT" title="Confirm your order" description="Review delivery details and choose how you want to pay." />

      <form className="checkout-layout" onSubmit={submit}>
        <div className="checkout-forms">
          <section className="panel checkout-panel">
            <div className="panel-heading"><div><span className="section-kicker">01 / DELIVERY</span><h2>Where should we send it?</h2></div></div>
            <div className="form-grid">
              <label className="field"><span>Full name</span><input required value={address.fullName} onChange={(event) => update("fullName", event.target.value)} placeholder="Your full name" autoComplete="name" /></label>
              <label className="field"><span>Phone number</span><input required type="tel" value={address.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+250 …" autoComplete="tel" /></label>
              <label className="field"><span>Email address</span><input required type="email" value={address.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
              <label className="field"><span>City</span><input required value={address.city} onChange={(event) => update("city", event.target.value)} placeholder="Kigali" autoComplete="address-level2" /></label>
              <label className="field field-wide"><span>Street address</span><input required value={address.address} onChange={(event) => update("address", event.target.value)} placeholder="Street, building, house number" autoComplete="street-address" /></label>
              <label className="field field-wide"><span>Country / region</span><input required value={address.country} onChange={(event) => update("country", event.target.value)} autoComplete="country-name" /></label>
              <label className="field field-wide"><span>Delivery note <small>(optional)</small></span><textarea value={address.note} onChange={(event) => update("note", event.target.value)} rows={3} placeholder="Landmarks, preferred drop-off point…" /></label>
            </div>
          </section>

          <section className="panel checkout-panel" id="payment">
            <div className="panel-heading"><div><span className="section-kicker">02 / PAYMENT</span><h2>Choose a payment method</h2></div></div>
            <div className="payment-options">
              {paymentOptions.map((option) => (
                <label className={`payment-option ${paymentMethod === option.id ? "selected" : ""}`} key={option.id}>
                  <input type="radio" name="payment" value={option.id} checked={paymentMethod === option.id} onChange={() => setPaymentMethod(option.id)} />
                  <span className="payment-icon" aria-hidden="true">{option.icon}</span>
                  <span><strong>{paymentMethodLabels[option.id]}</strong><small>{option.description}</small></span>
                  <span className="radio-dot" aria-hidden="true" />
                </label>
              ))}
            </div>
            <div className="secure-note">
              <span aria-hidden="true">✓</span>
              <div><strong>No card details are collected here.</strong><p>Card payments are completed on the provider&apos;s secure page. Mobile money payments require your approval on your phone.</p></div>
            </div>
          </section>
        </div>

        <aside className="checkout-summary">
          <div className="panel">
            <div className="panel-heading"><div><span className="section-kicker">03 / REVIEW</span><h2>Your order</h2></div></div>
            <div className="checkout-items">
              {cartLines.map((line) => (
                <div className="checkout-item" key={line.productId}>
                  <span>{line.product.name}</span>
                  <small>× {line.quantity}</small>
                  <strong>{formatMoney(line.product.price * line.quantity, currency)}</strong>
                </div>
              ))}
            </div>
            <dl className="checkout-totals">
              <div><dt>Subtotal ({cartCount} items)</dt><dd>{formatMoney(cartSubtotal, currency)}</dd></div>
              <div><dt>Delivery</dt><dd>{delivery ? formatMoney(delivery, currency) : "Included"}</dd></div>
              <div className="total-row"><dt>Estimated total</dt><dd>{formatMoney(total, currency)}</dd></div>
            </dl>
            <label className="consent-row">
              <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
              <span>I have reviewed my items, delivery details and payment choice.</span>
            </label>
            {error ? <p className="checkout-error" role="alert">{error}</p> : null}
            <button className="btn-primary full" type="submit">Place order request</button>
            <Link className="btn-secondary full" href="/cart">Back to basket</Link>
            <p className="summary-note">Your order is saved locally and synced to the live admin dashboard for catalog items. No payment is charged; live provider verification requires payment credentials.</p>
          </div>
        </aside>
      </form>
    </main>
  );
}
