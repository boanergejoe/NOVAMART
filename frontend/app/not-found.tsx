import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell route-fallback">
      <div className="loading-card">
        <span className="section-kicker">404</span>
        <h1>We couldn&apos;t find that page.</h1>
        <p>It may have moved, or the link may be outdated.</p>
        <div className="fallback-actions">
          <Link className="btn-primary" href="/">Back to home</Link>
          <Link className="btn-secondary" href="/shop">Browse products</Link>
        </div>
      </div>
    </main>
  );
}
