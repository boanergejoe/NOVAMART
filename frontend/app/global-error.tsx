"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#f7f8fb", color: "#101b3d", display: "grid", placeItems: "center", minHeight: "100vh" }}>
        <div style={{ maxWidth: 520, padding: 32, textAlign: "center" }}>
          <strong style={{ color: "#ff7900", letterSpacing: ".14em", fontSize: 12 }}>NOVAMART</strong>
          <h1 style={{ fontSize: 30, margin: "14px 0" }}>The app needs a restart.</h1>
          <p style={{ color: "#68718a", lineHeight: 1.6 }}>A critical error stopped this page from loading.</p>
          <button type="button" onClick={retry} style={{ border: 0, borderRadius: 8, background: "#1769ff", color: "white", padding: "12px 22px", fontWeight: 700, cursor: "pointer" }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
