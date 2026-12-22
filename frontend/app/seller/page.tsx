"use client";

import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { PageIntro, StatCard } from "@/components/ui";

const checklist = [
  { label: "Create your seller profile", description: "Store name, logo, payout contact and verification documents.", href: "/admin", action: "Open admin portal" },
  { label: "Add your first listing", description: "Photos, price, stock and delivery options for physical or digital goods.", href: "/services", action: "See service format" },
  { label: "Connect a payment method", description: "Mobile money or bank details for settlement after verification.", href: "/trust", action: "Review payments" },
  { label: "Publish and promote", description: "Use social commerce and NOVA to help customers discover your store.", href: "/social", action: "Explore live commerce" },
];

export default function SellerPage() {
  const { products, user, notify } = useStore();
  const sample = products.filter((product) => product.seller === "Nova Digital").slice(0, 5);

  return (
    <main className="page-shell seller-page">
      <PageIntro
        eyebrow="SELLER HUB"
        title={user?.role === "Seller" ? `${user.name.split(" ")[0]}'s seller center` : "Sell on NOVAMART"}
        description="Manage listings, understand performance and reach customers across physical, digital and service markets."
        action={<Link className="btn-primary" href="/admin">Open admin portal</Link>}
      />

      <div className="seller-hero">
        <div><span className="section-kicker">SELLER WORKSPACE</span><h2>One place for every kind of commerce.</h2><p>List products, publish services, join live shopping and track performance from a single dashboard.</p></div>
        <button type="button" className="btn-secondary" onClick={() => notify("Listing creation opens when the seller API is connected.", "info")}>Create a listing</button>
      </div>

      <div className="stat-grid four">
        <StatCard label="Live listings" value={sample.length} hint="Demo catalog" icon="◇" tone="blue" />
        <StatCard label="Store views" value="2.4k" hint="Last 30 days" icon="↗" tone="orange" />
        <StatCard label="Conversion" value="4.8%" hint="Preview metric" icon="✓" tone="green" />
        <StatCard label="Settlement" value="Pending" hint="Requires payout setup" icon="▤" tone="purple" />
      </div>

      <div className="seller-grid">
        <section className="panel">
          <div className="panel-heading"><div><span className="section-kicker">GETTING STARTED</span><h2>Seller onboarding</h2></div></div>
          <ol className="onboard-list">
            {checklist.map((item, index) => (
              <li key={item.label}>
                <span className="onboard-index">{index + 1}</span>
                <div><strong>{item.label}</strong><p>{item.description}</p></div>
                <Link href={item.href}>{item.action} →</Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel">
          <div className="panel-heading"><div><span className="section-kicker">CATALOG</span><h2>Sample listings</h2></div><Link href="/shop">View marketplace →</Link></div>
          <div className="seller-listings">
            {sample.map((product) => (
              <div className="seller-listing" key={product.id}>
                <div><strong>{product.name}</strong><small>{product.category} · {product.stock} in stock</small></div>
                <button type="button" className="text-action" onClick={() => notify(`${product.name} editing requires the seller API.`, "info")}>Manage</button>
              </div>
            ))}
          </div>
          <p className="admin-note">These previews are local. Real listing management requires seller endpoints and authentication.</p>
        </section>
      </div>
    </main>
  );
}
