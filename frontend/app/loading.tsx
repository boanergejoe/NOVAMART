export default function Loading() {
  return (
    <main className="page-shell route-fallback" role="status" aria-live="polite">
      <div className="loading-card">
        <span className="section-kicker">NOVAMART</span>
        <h1>Loading your experience…</h1>
        <div className="loading-bars"><span /><span /><span /></div>
      </div>
    </main>
  );
}
