"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

type AdminSession = { email: string; role: string };
type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock?: number;
  featured: boolean;
};
type Overview = {
  catalog: {
    productCount: number;
    featuredCount: number;
    categories: number;
    products: Product[];
  };
  users?: number;
  orders?: number;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function AdminPage() {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadOverview = useCallback(async () => {
    const response = await fetch(`${apiUrl}/api/admin/overview`, {
      credentials: "include",
    });
    if (!response.ok) throw new Error("Could not load the admin dashboard.");
    setOverview((await response.json()) as Overview);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${apiUrl}/api/auth/me`, { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as { admin: AdminSession };
      })
      .then(async (session) => {
        if (!active || !session) return;
        setAdmin(session.admin);
        await loadOverview();
      })
      .catch(() => {
        if (active) setError("Unable to reach the admin API. Check that the backend is running.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadOverview]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json()) as { admin?: AdminSession; message?: string };
      if (!response.ok || !result.admin) {
        throw new Error(result.message ?? "Sign-in failed. Check your credentials.");
      }
      setAdmin(result.admin);
      setPassword("");
      await loadOverview();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function signOut() {
    await fetch(`${apiUrl}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    setAdmin(null);
    setOverview(null);
  }

  if (loading) {
    return <main className="admin-loading" aria-live="polite">Loading admin portal...</main>;
  }

  if (!admin) {
    return (
      <main className="admin-login-shell">
        <section className="admin-login-card">
          <Link className="admin-brand" href="/" aria-label="NOVAMART home">
            <Image src="/novamart.logo.png" alt="NOVAMART" width={1536} height={1024} priority />
          </Link>
          <span className="admin-eyebrow">SECURE ADMINISTRATION</span>
          <h1>Welcome back</h1>
          <p>Sign in to manage your NOVAMART marketplace.</p>
          <form onSubmit={signIn} className="admin-login-form">
            <label htmlFor="admin-email">Admin email</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" />
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
            {error ? <div className="admin-error" role="alert">{error}</div> : null}
            <button type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in securely"}</button>
          </form>
          <Link className="back-to-shop" href="/">← Back to NOVAMART</Link>
        </section>
      </main>
    );
  }

  const catalog = overview?.catalog;
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/"><Image src="/novamart.logo.png" alt="NOVAMART" width={1536} height={1024} priority /></Link>
        <span className="sidebar-caption">WORKSPACE</span>
        <a className="sidebar-link selected" href="/admin"><span aria-hidden="true">◎</span> <span>Overview</span></a>
        <a className="sidebar-link" href="/admin#products"><span aria-hidden="true">▦</span> <span>Products</span></a>
        <a className="sidebar-link" href="/"><span aria-hidden="true">↗</span> <span>Storefront</span></a>
        <div className="sidebar-account">
          <span className="admin-avatar">A</span>
          <span className="account-name">{admin.email}<small>Administrator</small></span>
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out">↪</button>
        </div>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-eyebrow">MARKETPLACE CONTROL</span>
            <h1>Overview</h1>
          </div>
          <div className="admin-top-actions">
            <Link href="/">View storefront →</Link>
            <button type="button" onClick={signOut}>Sign out</button>
          </div>
        </header>
        {error ? <div className="admin-error" role="alert">{error}</div> : null}
        <div className="admin-welcome">
          <div>
            <span>YOUR MARKETPLACE, AT A GLANCE</span>
            <h2>Good to see you, Admin.</h2>
            <p>Here’s the latest snapshot of your product catalog, connected to PostgreSQL.</p>
          </div>
          <div className="welcome-spark" aria-hidden="true">✦</div>
        </div>
        <div className="admin-stats">
          <article className="admin-stat"><span className="stat-icon blue">▦</span><span className="stat-label">Catalog products</span><strong>{catalog?.productCount ?? "—"}</strong><small>Available in the storefront</small></article>
          <article className="admin-stat"><span className="stat-icon orange">★</span><span className="stat-label">Featured products</span><strong>{catalog?.featuredCount ?? "—"}</strong><small>Promoted in the catalog</small></article>
          <article className="admin-stat"><span className="stat-icon purple">◈</span><span className="stat-label">Product categories</span><strong>{catalog?.categories ?? "—"}</strong><small>With listed products</small></article>
          <article className="admin-stat"><span className="stat-icon blue">👤</span><span className="stat-label">Users</span><strong>{overview?.users ?? "—"}</strong><small>Registered accounts</small></article>
          <article className="admin-stat"><span className="stat-icon orange">🧾</span><span className="stat-label">Orders</span><strong>{overview?.orders ?? "—"}</strong><small>Total orders placed</small></article>
          <article className="admin-stat"><span className="stat-icon purple">●</span><span className="stat-label">Database</span><strong style={{fontSize: 18, color: '#218253'}}>Connected</strong><small>PostgreSQL (local)</small></article>
        </div>
        <section className="admin-panel" id="products">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-eyebrow">CATALOG</span>
              <h2>Product overview</h2>
            </div>
            <span className="catalog-count">{catalog?.productCount ?? 0} items</span>
          </div>
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Listing</th></tr></thead>
              <tbody>
                {catalog?.products.map((product) => (
                  <tr key={product.id}>
                    <td><strong>{product.name}</strong><small>{product.id}</small></td>
                    <td>{product.category}</td>
                    <td>{product.price.toLocaleString("en-US")} RWF</td>
                    <td>{product.stock ?? "—"}</td>
                    <td><span className={`listing-status ${product.featured ? "featured" : ""}`}>{product.featured ? "Featured" : "Active"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="admin-note">This dashboard reads live data from the NestJS API backed by PostgreSQL. Order, seller, and financial management will expand as those services are connected.</p>
        </section>
      </section>
    </main>
  );
}

