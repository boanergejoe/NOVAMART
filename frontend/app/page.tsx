"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  category: string;
  imageUrl: string;
};

const fallbackProducts: Product[] = [
  { id: "1", name: "NovaSound Pro", description: "Premium wireless headphones", price: 84500, rating: 4.9, reviewCount: 128, category: "Electronics", imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85" },
  { id: "2", name: "Classic Minimal Watch", description: "A timeless everyday watch", price: 42000, compareAt: 52500, rating: 4.7, reviewCount: 84, category: "Accessories", imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=85" },
  { id: "3", name: "Smart Coffee Maker", description: "Connected brewing for every morning", price: 68900, rating: 4.8, reviewCount: 62, category: "Home & Kitchen", imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=85" },
  { id: "4", name: "NovaFit Smart Watch", description: "Health, fitness and everyday connectivity", price: 79900, compareAt: 94000, rating: 4.6, reviewCount: 97, category: "Wearables", imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=85" },
];

function formatRwf(value: number) {
  return `${value.toLocaleString("en-US")} RWF`;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/products`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((items: Product[]) => setProducts(items))
      .catch(() => setProducts(fallbackProducts));
  }, []);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/products?search=${encodeURIComponent(query)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((items: Product[]) => setProducts(items))
      .catch(() => setProducts(fallbackProducts.filter((item) => `${item.name} ${item.category}`.toLowerCase().includes(query.toLowerCase()))));
  }

  function toggleSaved(id: string) {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" aria-label="NOVAMART home"><Image src="/novamart.logo.png" alt="NOVAMART" width={1536} height={1024} priority /></a>
        <nav className="nav-links" aria-label="Main navigation"><a className="active" href="#">Shop</a><a href="#categories">Categories</a><a href="#deals">Deals</a><a href="#live">Live</a></nav>
        <div className="header-actions"><button className="icon-button" type="button" aria-label="Search">⌕</button><button className="icon-button" type="button" aria-label="Shopping bag">♢<span className="cart-count">2</span></button><button className="avatar" type="button" aria-label="Open profile">AJ</button></div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> Your smart shopping hub</div>
          <h1>Discover more.<br /><em>Spend smarter.</em></h1>
          <p>Compare trusted sellers, find the right deal, and get AI-powered recommendations made for you.</p>
          <form className="search-box" onSubmit={submitSearch}><span className="search-symbol">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Search products, categories, or stores" aria-label="Search the marketplace" /><button type="submit">Search</button></form>
          <div className="popular"><span>Popular:</span><button type="button" onClick={() => setQuery("Smartphones")}>Smartphones</button><button type="button" onClick={() => setQuery("Sneakers")}>Sneakers</button><button type="button" onClick={() => setQuery("Office setup")}>Office setup</button></div>
        </div>
        <div className="hero-visual">
          <div className="orb orb-one" /><div className="orb orb-two" />
          <div className="hero-card card-back"><span className="tag">NEW DROP</span><Image src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=85" alt="Red sneakers" fill sizes="230px" /></div>
          <div className="hero-card card-front"><div className="card-rating">★ 4.9 <span>128 reviews</span></div><Image src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85" alt="Wireless headphones" fill sizes="330px" /><div className="product-float"><div><small>Premium audio</small><strong>NovaSound Pro</strong></div><b>84,500 RWF</b></div></div>
        </div>
      </section>

      <section className="category-section" id="categories">
        <div className="section-heading"><div><span className="section-kicker">EXPLORE</span><h2>Shop by category</h2></div><a href="#">View all <span>→</span></a></div>
        <div className="category-grid">
          {[["▯","Phones & Tablets","248 products","art-orange"],["▰","Computers","196 products","art-blue"],["◆","Fashion","1.2k products","art-purple"],["⌂","Home & Living","824 products","art-green"]].map(([icon,name,count,style]) => (
            <a className="category-card" href="#" key={name}><div className={`category-art ${style}`}><span className="device">{icon}</span></div><strong>{name}</strong><small>{count}</small></a>
          ))}
        </div>
      </section>

      <section className="deals-section" id="deals">
        <div className="section-heading"><div><span className="section-kicker">LIMITED OFFERS</span><h2>Deals worth a look</h2></div><div className="deal-timer"><b>08</b><span>:</span><b>42</b><span>:</span><b>19</b></div></div>
        <div className="product-grid">
          {products.slice(0, 3).map((product) => (
            <article className="product-card" key={product.id}>
              <button className={`heart ${saved.includes(product.id) ? "saved" : ""}`} type="button" onClick={() => toggleSaved(product.id)} aria-label="Save product">{saved.includes(product.id) ? "♥" : "♡"}</button>
              {product.compareAt ? <span className="discount">-{Math.round((1 - product.price / product.compareAt) * 100)}%</span> : null}
              <Image src={product.imageUrl} alt={product.name} width={600} height={220} sizes="(max-width: 700px) 100vw, 33vw" />
              <div className="product-meta"><small>{product.category}</small><h3>{product.name}</h3><div><strong>{formatRwf(product.price)}</strong>{product.compareAt ? <del>{formatRwf(product.compareAt)}</del> : null}</div></div>
            </article>
          ))}
        </div>
      </section>
      <button className="ai-button" type="button"><span className="spark">✦</span><span>Ask NOVA</span></button>
    </main>
  );
}
