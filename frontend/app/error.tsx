"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-shell route-fallback">
      <div className="loading-card error-card">
        <span className="section-kicker">SOMETHING WENT WRONG</span>
        <h1>We couldn&apos;t load this page.</h1>
        <p>The experience is still a prototype. Try again, or return to the storefront.</p>
        <div className="fallback-actions">
          <button className="btn-primary" type="button" onClick={retry}>Try again</button>
          <Link className="btn-secondary" href="/">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
