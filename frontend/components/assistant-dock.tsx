"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AssistantDock() {
  const pathname = usePathname();
  if (pathname === "/assistant" || pathname.startsWith("/admin")) return null;
  return (
    <Link className="ai-button" href="/assistant" aria-label="Open the NOVA shopping assistant">
      <span className="spark" aria-hidden="true">✦</span>
      <span>Ask NOVA</span>
    </Link>
  );
}
