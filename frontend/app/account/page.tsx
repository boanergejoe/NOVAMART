"use client";

import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { EmptyState, PageIntro, StatCard } from "@/components/ui";
import { initials } from "@/lib/format";

export default function AccountPage() {
  const { user, orders, wishlist, cartCount, currency, setCurrency, signOut, notify } = useStore();

  if (!user) {
    return (
      <main className="page-shell">
        <PageIntro eyebrow="YOUR ACCOUNT" title="Account" description="Sign in to see your orders, saved items and preferences." />
        <EmptyState icon="IN" title="You are not signed in" description="Use a demo profile to explore the account and seller areas." action={<Link className="btn-primary" href="/login">Sign in</Link>} />
      </main>
    );
  }

  return (
    <main className="page-shell account-page">
      <PageIntro eyebrow="YOUR ACCOUNT" title={`Hello, ${user.name.split(" ")[0]}`} description="Manage your demo profile, preferences and shopping activity." action={<button type="button" className="btn-secondary" onClick={() => { signOut(); notify("Signed out.", "info"); }}>Sign out</button>} />

      <section className="profile-banner">
        <span className="profile-avatar">{initials(user.name)}</span>
        <div><h2>{user.name}</h2><p>{user.email}</p></div>
        <span className="role-pill">{user.role} account</span>
      </section>

      <div className="stat-grid three">
        <StatCard label="Orders" value={orders.length} hint="Saved in this browser" icon="↗" tone="blue" />
        <StatCard label="Wishlist" value={wishlist.length} hint="Saved products" icon="♡" tone="orange" />
        <StatCard label="Basket" value={cartCount} hint="Items ready for checkout" icon="♢" tone="purple" />
      </div>

      <div className="account-grid">
        <section className="panel">
          <div className="panel-heading"><div><span className="section-kicker">PREFERENCES</span><h2>Display settings</h2></div></div>
          <label className="field"><span>Currency</span><select value={currency} onChange={(event) => setCurrency(event.target.value as "RWF" | "USD")}><option value="RWF">RWF — Rwandan franc</option><option value="USD">USD — US dollar</option></select></label>
          <p className="field-help">Conversion is an estimate for display. Live FX rates require the pricing service.</p>
        </section>
        <section className="panel">
          <div className="panel-heading"><div><span className="section-kicker">QUICK LINKS</span><h2>Manage your activity</h2></div></div>
          <div className="quick-links">
            <Link href="/orders">View orders <span>→</span></Link>
            <Link href="/wishlist">Open wishlist <span>→</span></Link>
            <Link href="/compare">Compare products <span>→</span></Link>
            {user.role === "Seller" ? <Link href="/seller">Seller center <span>→</span></Link> : <Link href="/seller">Start selling <span>→</span></Link>}
          </div>
        </section>
      </div>
    </main>
  );
}
