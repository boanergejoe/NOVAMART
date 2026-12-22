"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type AdminSession = { email: string; role: string };
type Product = { id: string; name: string; description?: string; category: string; price: number; compareAt?: number; stock?: number; featured: boolean; imageUrl?: string; seller?: string };
type OrderLine = { name: string; quantity: number; price: number };
type OrderRow = { id: string; customer: string; status: string; total: number; items: number; lines?: OrderLine[]; createdAt: string };
type FullOrder = { id: string; customer: string; status: string; total: number; items: OrderLine[]; createdAt: string };
type CategoryBreakdown = { name: string; products: number; stock: number; value: number };
type StatusBreakdown = { status: string; count: number; total: number };
type SalesPoint = { date: string; label: string; revenue: number; orders: number };
type TopProduct = { name: string; units: number; revenue: number };
type CustomerRow = { name: string; email: string; orders: number; total: number };
type Overview = {
  catalog: { productCount: number; featuredCount: number; categories: number; products: Product[] };
  users?: number; orders?: number; revenue?: number; totalStock?: number; inventoryValue?: number;
  categoryBreakdown?: CategoryBreakdown[]; statusBreakdown?: StatusBreakdown[]; salesTrend?: SalesPoint[];
  topProducts?: TopProduct[]; customers?: CustomerRow[]; lowStock?: Product[]; recentOrders?: OrderRow[];
  generatedAt?: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const emptyForm = { name: "", description: "", price: "", compareAt: "", stock: "", imageUrl: "", category: "", seller: "NovaMart Official", featured: false };
const maxUploadBytes = 5 * 1024 * 1024;
const allowedImageTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];

function absoluteImage(url?: string) {
  if (!url) return "";
  return url.startsWith("/uploads/") ? `${apiUrl}${url}` : url;
}
const statuses = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

function money(n: number) { return `RWF ${Math.round(n).toLocaleString("en-US")}`; }
function shortDate(v: string) { const d = new Date(v); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }

function RevenueTrend({ points }: { points: SalesPoint[] }) {
  const max = Math.max(1, ...points.map((p) => p.revenue));
  const barWidth = 28;
  const step = 44;
  const baseline = 138;
  const maxBarHeight = 108;
  const barHeight = (value: number) => (value <= 0 ? 2 : Math.max(4, (value / max) * maxBarHeight));
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${i * step + barWidth / 2 + 8} ${baseline - barHeight(p.revenue) - 6}`)
    .join(" ");

  return (
    <div className="admin-trend">
      <svg viewBox="0 0 640 180" role="img" aria-label="Daily revenue trend over the last 14 days" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="nova-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4e93ff" />
            <stop offset="100%" stopColor="#1769ff" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((ratio) => (
          <line key={ratio} x1="0" x2="640" y1={baseline - ratio * maxBarHeight} y2={baseline - ratio * maxBarHeight} stroke="#eef1f7" strokeWidth="1" />
        ))}
        {points.map((p, i) => {
          const h = barHeight(p.revenue);
          const x = i * step + 8;
          return (
            <g key={p.date}>
              <rect x={x} y={baseline - h} width={barWidth} height={h} rx="4" fill="url(#nova-bar)" opacity={p.revenue > 0 ? 0.9 : 0.25}>
                <title>{`${p.label}: ${money(p.revenue)} (${p.orders} order${p.orders === 1 ? "" : "s"})`}</title>
              </rect>
              {i % 2 === 0 ? <text x={x + barWidth / 2} y="164" textAnchor="middle" fontSize="10" fill="#9aa2b4">{p.label}</text> : null}
            </g>
          );
        })}
        {points.some((p) => p.revenue > 0) ? <path d={linePath} fill="none" stroke="#ff7900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <div className="trend-legend"><span className="legend-dot blue" /> Daily revenue <span className="legend-dot orange" /> Trend line</div>
    </div>
  );
}

export default function AdminPage() {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [allOrders, setAllOrders] = useState<FullOrder[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busy, setBusy] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "products" | "orders">("overview");
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [orderSearch, setOrderSearch] = useState("");

  const loadOverview = useCallback(async () => {
    const response = await fetch(`${apiUrl}/api/admin/overview`, { credentials: "include" });
    if (!response.ok) throw new Error("Could not load the admin dashboard.");
    setOverview((await response.json()) as Overview);
  }, []);

  const loadOrders = useCallback(async () => {
    const response = await fetch(`${apiUrl}/api/admin/orders`, { credentials: "include" });
    if (response.ok) setAllOrders((await response.json()) as FullOrder[]);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`${apiUrl}/api/auth/me`, { credentials: "include" })
      .then(async (r) => (r.ok ? ((await r.json()) as { admin: AdminSession }) : null))
      .then(async (session) => {
        if (!active || !session) return;
        setAdmin(session.admin);
        await Promise.all([loadOverview(), loadOrders()]);
      })
      .catch(() => { if (active) setError("Unable to reach the admin API. Check that the backend is running."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadOverview, loadOrders]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSubmitting(true); setError("");
    try {
      const r = await fetch(`${apiUrl}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email, password }) });
      const result = (await r.json()) as { admin?: AdminSession; message?: string };
      if (!r.ok || !result.admin) throw new Error(result.message ?? "Sign-in failed. Check your credentials.");
      setAdmin(result.admin); setPassword("");
      await Promise.all([loadOverview(), loadOrders()]);
    } catch (e) { setError(e instanceof Error ? e.message : "Sign-in failed."); }
    finally { setSubmitting(false); }
  }

  async function signOut() {
    await fetch(`${apiUrl}/api/auth/logout`, { method: "POST", credentials: "include" }).catch(() => undefined);
    setAdmin(null); setOverview(null); setAllOrders([]);
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview((current) => { if (current.startsWith("blob:")) URL.revokeObjectURL(current); return ""; });
  }

  function selectImage(file?: File | null) {
    clearImage();
    if (!file) return;
    if (!allowedImageTypes.includes(file.type)) {
      setError("Please choose a PNG, JPG, WEBP or GIF image.");
      return;
    }
    if (file.size > maxUploadBytes) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setForm((current) => ({ ...current, imageUrl: "" }));
  }

  function startEdit(p: Product) {
    clearImage();
    setEditingId(p.id);
    setForm({ name: p.name, description: p.description ?? "", price: String(p.price), compareAt: p.compareAt ? String(p.compareAt) : "", stock: String(p.stock ?? 0), imageUrl: p.imageUrl ?? "", category: p.category, seller: p.seller ?? "NovaMart Official", featured: p.featured });
    setImagePreview(absoluteImage(p.imageUrl));
    setImageMode(p.imageUrl?.startsWith("/uploads/") || !p.imageUrl ? "upload" : "url");
    setTab("products");
    setNotice(""); setError("");
  }
  function resetForm() {
    clearImage();
    setEditingId(null);
    setForm(emptyForm);
    setImageMode("upload");
  }

  async function refreshAll() { await Promise.all([loadOverview(), loadOrders()]); }

  async function uploadImage(file: File) {
    const data = new FormData();
    data.append("file", file);
    const r = await fetch(`${apiUrl}/api/admin/uploads/image`, { method: "POST", credentials: "include", body: data });
    const result = (await r.json().catch(() => ({}))) as { url?: string; message?: string };
    if (!r.ok || !result.url) throw new Error(result.message ?? "Could not upload the image.");
    return result.url;
  }

  async function saveProduct(e: FormEvent) {
    e.preventDefault(); setBusy("save"); setError(""); setNotice("");
    try {
      let imageUrl = form.imageUrl.trim();
      if (imageFile) {
        setUploading(true);
        imageUrl = await uploadImage(imageFile);
        setUploading(false);
      }
      if (!imageUrl) throw new Error("Upload an image or provide an image URL.");
      const payload = { ...form, imageUrl, price: Number(form.price), compareAt: form.compareAt === "" ? null : Number(form.compareAt), stock: Number(form.stock || 0) };
      const url = editingId ? `${apiUrl}/api/admin/products/${editingId}` : `${apiUrl}/api/admin/products`;
      const r = await fetch(url, { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(payload) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((data as { message?: string }).message ?? "Could not save product.");
      setNotice(editingId ? "Product updated." : "Product created.");
      resetForm(); await refreshAll();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save product."); }
    finally { setUploading(false); setBusy(""); }
  }

  async function deleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    setBusy(id); setError(""); setNotice("");
    try {
      const r = await fetch(`${apiUrl}/api/admin/products/${id}`, { method: "DELETE", credentials: "include" });
      if (!r.ok) throw new Error("Could not delete product.");
      setNotice("Product deleted."); if (editingId === id) resetForm(); await refreshAll();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete product."); }
    finally { setBusy(""); }
  }

  async function toggleFeatured(p: Product) {
    setBusy(p.id); setError(""); setNotice("");
    try {
      const r = await fetch(`${apiUrl}/api/admin/products/${p.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ featured: !p.featured }) });
      if (!r.ok) throw new Error("Could not update product.");
      await refreshAll();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update product."); }
    finally { setBusy(""); }
  }

  async function updateOrderStatus(id: string, status: string) {
    setBusy(id); setError(""); setNotice("");
    try {
      const r = await fetch(`${apiUrl}/api/admin/orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ status }) });
      if (!r.ok) throw new Error("Could not update order status.");
      setNotice(`Order ${id.slice(-6).toUpperCase()} updated to ${status}.`);
      await refreshAll();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update order status."); }
    finally { setBusy(""); }
  }

  const maxCategoryValue = useMemo(() => Math.max(1, ...(overview?.categoryBreakdown ?? []).map((c) => c.value)), [overview]);
  const maxCategoryCount = useMemo(() => Math.max(1, ...(overview?.categoryBreakdown ?? []).map((c) => c.products)), [overview]);
  const maxTopProduct = useMemo(() => Math.max(1, ...(overview?.topProducts ?? []).map((p) => p.revenue)), [overview]);
  const totalStatusCount = useMemo(() => Math.max(1, (overview?.statusBreakdown ?? []).reduce((s, x) => s + x.count, 0)), [overview]);
  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    return allOrders.filter((o) =>
      (orderFilter === "ALL" || o.status === orderFilter) &&
      (!query || o.customer.toLowerCase().includes(query) || o.id.toLowerCase().includes(query) || o.items.some((i) => i.name.toLowerCase().includes(query))),
    );
  }, [allOrders, orderFilter, orderSearch]);

  if (loading) return <main className="admin-loading" aria-live="polite">Loading admin portal...</main>;

  if (!admin) {
    return (
      <main className="admin-login-shell">
        <section className="admin-login-card">
          <Link className="admin-brand" href="/" aria-label="NOVAMART home">
            <Image src="/novamart-logo-clear.png" alt="NOVAMART" width={900} height={311} priority />
          </Link>
          <span className="admin-eyebrow">SECURE ADMINISTRATION</span>
          <h1>Welcome back</h1>
          <p>Sign in to manage your NOVAMART marketplace.</p>
          <form onSubmit={signIn} className="admin-login-form">
            <label htmlFor="admin-email">Admin email</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
            {error ? <div className="admin-error" role="alert">{error}</div> : null}
            <button type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in securely"}</button>
          </form>
          <Link className="back-to-shop" href="/">Back to NOVAMART</Link>
        </section>
      </main>
    );
  }

  const catalog = overview?.catalog;
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" href="/"><Image src="/novamart-logo-clear.png" alt="NOVAMART" width={900} height={311} priority /></Link>
        <span className="sidebar-caption">WORKSPACE</span>
        <button type="button" className={`sidebar-link ${tab === "overview" ? "selected" : ""}`} onClick={() => setTab("overview")}><span aria-hidden="true">O</span> <span>Overview</span></button>
        <button type="button" className={`sidebar-link ${tab === "products" ? "selected" : ""}`} onClick={() => setTab("products")}><span aria-hidden="true">#</span> <span>Products</span></button>
        <button type="button" className={`sidebar-link ${tab === "orders" ? "selected" : ""}`} onClick={() => setTab("orders")}><span aria-hidden="true">O</span> <span>Orders</span></button>
        <a className="sidebar-link" href="/"><span aria-hidden="true">-&gt;</span> <span>Storefront</span></a>
        <div className="sidebar-account">
          <span className="admin-avatar">{admin.email.slice(0, 1).toUpperCase()}</span>
          <span className="account-name">{admin.email}<small>Administrator</small></span>
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out">X</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-eyebrow">MARKETPLACE CONTROL</span><h1>{tab === "overview" ? "Overview" : tab === "products" ? "Products" : "Orders & purchases"}</h1></div>
          <div className="admin-top-actions"><Link href="/">View storefront -&gt;</Link><button type="button" onClick={signOut}>Sign out</button></div>
        </header>

        {error ? <div className="admin-error" role="alert" style={{ marginBottom: 14 }}>{error}</div> : null}
        {notice ? <div className="admin-notice" role="status">{notice}</div> : null}

        <div className="admin-welcome">
          <div>
            <span>YOUR MARKETPLACE, AT A GLANCE</span>
            <h2>Good to see you, Admin.</h2>
            <p>Live catalog, purchases, and inventory analytics connected to PostgreSQL.</p>
          </div>
          <div className="welcome-spark" aria-hidden="true">*</div>
        </div>

        <div className="admin-stats">
          <article className="admin-stat"><span className="stat-icon blue">#</span><span className="stat-label">Catalog products</span><strong>{catalog?.productCount ?? "-"}</strong><small>Available in catalog</small></article>
          <article className="admin-stat"><span className="stat-icon orange">*</span><span className="stat-label">Featured</span><strong>{catalog?.featuredCount ?? "-"}</strong><small>Promoted products</small></article>
          <article className="admin-stat"><span className="stat-icon purple">D</span><span className="stat-label">Categories</span><strong>{catalog?.categories ?? "-"}</strong><small>Active categories</small></article>
          <article className="admin-stat"><span className="stat-icon blue">U</span><span className="stat-label">Users</span><strong>{overview?.users ?? "-"}</strong><small>Registered accounts</small></article>
          <article className="admin-stat"><span className="stat-icon orange">O</span><span className="stat-label">Orders</span><strong>{overview?.orders ?? "-"}</strong><small>Tracked purchases</small></article>
          <article className="admin-stat"><span className="stat-icon purple">RWF</span><span className="stat-label">Revenue (tracked)</span><strong style={{ fontSize: 22 }}>{money(overview?.revenue ?? 0)}</strong><small>Non-cancelled orders</small></article>
          <article className="admin-stat"><span className="stat-icon blue">B</span><span className="stat-label">Stock units</span><strong>{overview?.totalStock ?? "-"}</strong><small>Units in inventory</small></article>
          <article className="admin-stat"><span className="stat-icon orange">V</span><span className="stat-label">Inventory value</span><strong style={{ fontSize: 22 }}>{money(overview?.inventoryValue ?? 0)}</strong><small>Price x stock</small></article>
          <article className="admin-stat"><span className="stat-icon purple">DB</span><span className="stat-label">Database</span><strong style={{ fontSize: 18, color: "#218253" }}>Connected</strong><small>PostgreSQL</small></article>
        </div>

        {tab === "overview" && (
          <div className="admin-grid-2">
            <section className="admin-panel admin-panel-wide">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">ANALYSIS</span><h2>Revenue trend (last 14 days)</h2></div><span className="catalog-count">{money(overview?.revenue ?? 0)} total</span></div>
              <RevenueTrend points={overview?.salesTrend ?? []} />
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">ANALYSIS</span><h2>Inventory value by category</h2></div></div>
              <div className="admin-chart">
                {(overview?.categoryBreakdown ?? []).map((c) => (
                  <div className="chart-row" key={c.name}>
                    <div className="chart-label"><span>{c.name}</span><small>{money(c.value)}</small></div>
                    <div className="chart-track"><div className="chart-fill blue" style={{ width: `${(c.value / maxCategoryValue) * 100}%` }} /></div>
                  </div>
                ))}
                {(overview?.categoryBreakdown ?? []).length === 0 ? <p className="admin-note">No category data yet.</p> : null}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">ANALYSIS</span><h2>Products by category</h2></div></div>
              <div className="admin-chart">
                {(overview?.categoryBreakdown ?? []).map((c) => (
                  <div className="chart-row" key={c.name}>
                    <div className="chart-label"><span>{c.name}</span><small>{c.products} items / {c.stock} units</small></div>
                    <div className="chart-track"><div className="chart-fill orange" style={{ width: `${(c.products / maxCategoryCount) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">PURCHASES</span><h2>Top-selling items</h2></div></div>
              <div className="admin-chart">
                {(overview?.topProducts ?? []).map((p) => (
                  <div className="chart-row" key={p.name}>
                    <div className="chart-label"><span>{p.name}</span><small>{p.units} sold - {money(p.revenue)}</small></div>
                    <div className="chart-track"><div className="chart-fill blue" style={{ width: `${(p.revenue / maxTopProduct) * 100}%` }} /></div>
                  </div>
                ))}
                {(overview?.topProducts ?? []).length === 0 ? <p className="admin-note">No sales recorded yet.</p> : null}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">TRACKING</span><h2>Order status breakdown</h2></div></div>
              <div className="admin-chart">
                {(overview?.statusBreakdown ?? []).map((s) => (
                  <div className="chart-row" key={s.status}>
                    <div className="chart-label"><span>{s.status}</span><small>{s.count} order(s) - {money(s.total)}</small></div>
                    <div className="chart-track"><div className="chart-fill purple" style={{ width: `${(s.count / totalStatusCount) * 100}%` }} /></div>
                  </div>
                ))}
                {(overview?.statusBreakdown ?? []).length === 0 ? <p className="admin-note">No orders tracked yet.</p> : null}
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">CUSTOMERS</span><h2>Top customers by spend</h2></div></div>
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Customer</th><th>Orders</th><th>Total spend</th></tr></thead>
                  <tbody>
                    {(overview?.customers ?? []).map((c) => (
                      <tr key={c.name}><td><strong>{c.name}</strong><small>{c.email}</small></td><td>{c.orders}</td><td>{money(c.total)}</td></tr>
                    ))}
                    {(overview?.customers ?? []).length === 0 ? <tr><td colSpan={3} className="admin-note">No customer purchases yet.</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">ATTENTION</span><h2>Low stock items</h2></div></div>
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Value</th></tr></thead>
                  <tbody>
                    {(overview?.lowStock ?? []).map((p) => (
                      <tr key={p.id}><td><strong>{p.name}</strong></td><td>{p.category}</td><td><span className={`listing-status ${(p.stock ?? 0) <= 5 ? "danger" : "warn"}`}>{p.stock ?? 0} left</span></td><td>{money(p.price * (p.stock ?? 0))}</td></tr>
                    ))}
                    {(overview?.lowStock ?? []).length === 0 ? <tr><td colSpan={4} className="admin-note">No low-stock items.</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === "products" && (
          <div className="admin-grid-2">
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">MANAGE</span><h2>{editingId ? "Edit product" : "Add product"}</h2></div>{editingId ? <button type="button" className="admin-link-btn" onClick={resetForm}>Cancel edit</button> : null}</div>
              <form className="admin-form" onSubmit={saveProduct}>
                <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required placeholder="e.g. Audio" /></label>
                <label>Price (RWF)<input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
                <label>Compare-at (RWF)<input type="number" min="0" value={form.compareAt} onChange={(e) => setForm({ ...form, compareAt: e.target.value })} placeholder="Optional" /></label>
                <label>Stock<input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></label>
                <label>Seller<input value={form.seller} onChange={(e) => setForm({ ...form, seller: e.target.value })} /></label>
                <div className="admin-image-field full">
                  <div className="admin-image-head">
                    <span className="admin-field-label">Product image</span>
                    <div className="admin-mode-switch" role="group" aria-label="Image source">
                      <button type="button" className={imageMode === "upload" ? "active" : ""} onClick={() => { clearImage(); setForm((current) => ({ ...current, imageUrl: "" })); setImageMode("upload"); }}>Upload file</button>
                      <button type="button" className={imageMode === "url" ? "active" : ""} onClick={() => { clearImage(); setImageMode("url"); }}>Image URL</button>
                    </div>
                  </div>
                  {imageMode === "upload" ? (
                    <label
                      className={`admin-dropzone ${imagePreview ? "has-image" : ""}`}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); selectImage(e.dataTransfer.files?.[0]); }}
                    >
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => selectImage(e.target.files?.[0])} aria-label="Upload product image" />
                      {imagePreview ? (
                        <span className="admin-image-preview">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={imagePreview} alt="Selected product preview" />
                        </span>
                      ) : null}
                      <span className="admin-dropzone-copy">
                        <strong>{imageFile ? imageFile.name : "Choose an image or drag & drop"}</strong>
                        <small>PNG, JPG, WEBP or GIF - max 5 MB</small>
                      </span>
                    </label>
                  ) : (
                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(e) => { setForm({ ...form, imageUrl: e.target.value }); setImagePreview(e.target.value); }}
                      placeholder="https://example.com/product.jpg"
                      aria-label="Product image URL"
                    />
                  )}
                </div>
                <label className="full">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={3} /></label>
                <label className="check"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured product</label>
                <div className="admin-form-actions"><button type="submit" className="admin-primary-btn" disabled={busy === "save"}>{uploading ? "Uploading image..." : busy === "save" ? "Saving..." : editingId ? "Update product" : "Create product"}</button></div>
              </form>
            </section>

            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span className="admin-eyebrow">CATALOG</span><h2>All products</h2></div><span className="catalog-count">{catalog?.productCount ?? 0} items</span></div>
              <div className="admin-table-scroll">
                <table className="admin-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Inventory</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {catalog?.products.map((p) => (
                      <tr key={p.id}>
                        <td><strong>{p.name}</strong><small>{p.seller ?? "-"}</small></td>
                        <td>{p.category}</td>
                        <td>{money(p.price)}</td>
                        <td>{p.stock ?? 0}</td>
                        <td>{money(p.price * (p.stock ?? 0))}</td>
                        <td><span className={`listing-status ${p.featured ? "featured" : ""}`}>{p.featured ? "Featured" : "Active"}</span></td>
                        <td className="admin-actions">
                          <button type="button" className="admin-link-btn" onClick={() => startEdit(p)}>Edit</button>
                          <button type="button" className="admin-link-btn" onClick={() => toggleFeatured(p)} disabled={busy === p.id}>{p.featured ? "Unfeature" : "Feature"}</button>
                          <button type="button" className="admin-link-btn danger" onClick={() => deleteProduct(p.id)} disabled={busy === p.id}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === "orders" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><span className="admin-eyebrow">PURCHASES</span><h2>Orders & purchase tracking</h2></div>
              <div className="admin-order-tools">
                <input className="admin-select" type="search" value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} placeholder="Search customer, item, order..." aria-label="Search orders" />
                <select className="admin-select" value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)} aria-label="Filter by status">
                  <option value="ALL">All statuses</option>
                  {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span className="catalog-count">{filteredOrders.length} shown</span>
              </div>
            </div>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items purchased</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>#{o.id.slice(-8).toUpperCase()}</strong><small>{o.id}</small></td>
                      <td>{shortDate(o.createdAt)}</td>
                      <td>{o.customer}</td>
                      <td>
                        <div className="order-lines">
                          {o.items.map((item, index) => (
                            <span key={`${item.name}-${index}`}>{item.quantity}x {item.name} ({money(item.price)})</span>
                          ))}
                        </div>
                      </td>
                      <td>{money(o.total)}</td>
                      <td><span className={`listing-status ${o.status === "DELIVERED" || o.status === "PAID" ? "featured" : o.status === "CANCELLED" || o.status === "REFUNDED" ? "danger" : ""}`}>{o.status}</span></td>
                      <td>
                        <select className="admin-select" value={o.status} disabled={busy === o.id} onChange={(e) => updateOrderStatus(o.id, e.target.value)}>
                          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 ? (
                    <tr><td colSpan={7} className="admin-note">No purchases match this filter. Orders placed through checkout appear here automatically.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </section>
    </main>
  );
}
