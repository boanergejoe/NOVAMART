"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AssistantDock } from "./assistant-dock";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useStore } from "./store-provider";

function Toasts() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          className={`toast toast-${toast.tone}`}
          type="button"
          onClick={() => dismissToast(toast.id)}
        >
          <span aria-hidden="true">{toast.tone === "error" ? "!" : "✓"}</span>
          {toast.message}
        </button>
      ))}
    </div>
  );
}

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      {isAdmin ? null : <SiteHeader />}
      <div className="app-content">{children}</div>
      {isAdmin ? null : <SiteFooter />}
      {isAdmin ? null : <AssistantDock />}
      <Toasts />
    </>
  );
}
