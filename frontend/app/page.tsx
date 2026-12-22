"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";
import { categories, demoProducts } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";

export default function Home() {
  const router = useRouter();
  const { products, currency } = useStore();
  const [query, setQuery] = useState("");
  const featured = products.filter((product) => product.featured).slice(0, 3);
  const cards = featured.length > 0 ? featured : products.slice(0, 3) || demoProducts.slice(0, 3);
  const heroProduct = products.find((product) => product.id === "1") ?? products[0] ?? demoProducts[0];

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    router.push(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> Your smart shopping hub</div>
          <h1>Discover more.<br /><em>Spend smarter.</em></h1>
          <p>Compare trusted sellers, find the right deal, and get AI-powered recommendations made for you.</p>
          <form className="search-box" onSubmit={submitSearch}>
            <span className="search-symbol" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search products, categories, or stores"
              aria-label="Search the marketplace"
            />
            <button type="submit">Search</button>
          </form>
          <div className="popular">
            <span>Popular:</span>
            <Link href="/shop?q=laptop">Laptops</Link>
            <Link href="/shop?q=sneakers">Sneakers</Link>
            <Link href="/assistant">Office setup</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="orb orb-one" /><div className="orb orb-two" />
          <div className="hero-card card-back">
            <span className="tag">NEW DROP</span>
            <Image
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=85"
              alt="Red sneakers"
              fill
              sizes="230px"
            />
          </div>
          <div className="hero-card card-front">
            <div className="card-rating">★ 4.9 <span>128 reviews</span></div>
            <Image
              src={heroProduct.imageUrl}
              alt={heroProduct.name}
              fill
              sizes="330px"
              loading="eager"
              fetchPriority="high"
            />
            <div className="product-float">
              <div><small>Premium audio</small><strong>{heroProduct.name}</strong></div>
              <b>{formatMoney(heroProduct.price, currency)}</b>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="Platform promises">
        <div><span aria-hidden="true">✦</span><strong>AI-guided discovery</strong><small>Find the right fit faster</small></div>
        <div><span aria-hidden="true">✓</span><strong>Verified sellers</strong><small>Shop with confidence</small></div>
        <div><span aria-hidden="true">🛡</span><strong>Buyer protection</strong><small>Clear dispute process</small></div>
        <div><span aria-hidden="true">↗</span><strong>Live tracking</strong><small>Know where your order is</small></div>
      </section>

      <section className="category-section" id="categories">
        <div className="section-heading">
          <div><span className="section-kicker">EXPLORE</span><h2>Shop by category</h2></div>
          <Link href="/categories">View all <span aria-hidden="true">→</span></Link>
        </div>
        <div className="category-grid">
          {categories.slice(0, 4).map((category) => (
            <Link
              className="category-card"
              href={`/shop?category=${encodeURIComponent(category.name)}`}
              key={category.name}
            >
              <div className={`category-art ${category.style}`}><span className="device">{category.icon}</span></div>
              <strong>{category.name}</strong>
              <small>{products.filter((item) => item.category === category.name).length || "Explore"} products</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="deals-section" id="deals">
        <div className="section-heading">
          <div><span className="section-kicker">LIMITED OFFERS</span><h2>Deals worth a look</h2></div>
          <Link href="/deals">See all deals <span aria-hidden="true">→</span></Link>
        </div>
        <div className="product-grid">
          {cards.map((product) => <ProductCard key={product.id} product={product} priority />)}
        </div>
      </section>

      <section className="agent-banner">
        <div>
          <span className="section-kicker">AUTONOMOUS SHOPPING</span>
          <h2>Describe the outcome. NOVA builds the plan.</h2>
          <p>Tell the agent what you need and your budget. It compares products, checks sellers and prepares a cart for your approval.</p>
        </div>
        <Link className="btn-primary" href="/assistant">Try NOVA</Link>
      </section>
    </main>
  );
}
