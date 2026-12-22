"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { initials } from "@/lib/format";
import { useStore } from "./store-provider";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/deals", label: "Deals" },
  { href: "/social", label: "Live" },
  { href: "/digital", label: "Digital" },
  { href: "/services", label: "Services" },
  { href: "/seller", label: "Sell" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, user, currency, setCurrency } = useStore();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : "/shop");
    setMenuOpen(false);
  }

  return (
    <header className="topbar site-header">
      <Link className="brand" href="/" aria-label="NOVAMART home">
        <Image src="/novamart.logo.png" alt="NOVAMART" width={160} height={107} priority={false} />
      </Link>

      <nav className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? "active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="header-actions">
        <form className="header-search" onSubmit={submitSearch} role="search">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search NOVAMART"
            aria-label="Search products"
          />
          <button type="submit" aria-label="Submit search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>
        </form>
        <label className="currency-picker" aria-label="Display currency">
          <select value={currency} onChange={(event) => setCurrency(event.target.value as "RWF" | "USD")}>
            <option value="RWF">RWF</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <Link className="icon-button header-icon" href="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.8 8.6a4.5 4.5 0 0 0-7.8-3L12 6.6l-1-1a4.5 4.5 0 0 0-7.8 3c0 1.4.6 2.7 1.6 3.6L12 19l7.2-6.8a5 5 0 0 0 1.6-3.6Z"/></svg>
          {wishlist.length > 0 ? <span className="cart-count">{wishlist.length}</span> : null}
        </Link>
        <Link className="icon-button header-icon" href="/cart" aria-label={`Shopping basket, ${cartCount} items`}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8Z"/></svg>
          <span className="cart-count">{cartCount}</span>
        </Link>
        <Link className="avatar" href={user ? "/account" : "/login"} aria-label={user ? "Open account" : "Sign in"}>
          {user ? initials(user.name) : "IN"}
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          )}
        </button>
      </div>
    </header>
  );
}
