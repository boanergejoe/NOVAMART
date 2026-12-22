"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { PageIntro } from "@/components/ui";
import { formatMoney } from "@/lib/format";

const rooms = [
  { id: "r1", title: "Friday tech drop", host: "Nova Digital", viewers: "1.2k", productId: "6", tag: "Live now" },
  { id: "r2", title: "Home makeover hour", host: "Home Nova", viewers: "842", productId: "9", tag: "Live now" },
  { id: "r3", title: "Style edit: everyday fits", host: "Urban Step", viewers: "566", productId: "5", tag: "Replay" },
];

const posts = [
  { id: "p1", author: "Kigali Styles", body: "New arrivals are live. Save your favourites, then ask NOVA to compare them within your budget.", likes: 128, comments: 24 },
  { id: "p2", author: "NOVAMART Academy", body: "Our digital playbook is now in the marketplace. Download it after checkout verification.", likes: 96, comments: 18 },
  { id: "p3", author: "Lens House", body: "Book a product photography session this week. Service requests are preview-only until scheduling is connected.", likes: 74, comments: 11 },
];

export default function SocialPage() {
  const { products, currency, notify } = useStore();
  const [activeRoom, setActiveRoom] = useState(rooms[0].id);
  const room = rooms.find((item) => item.id === activeRoom) ?? rooms[0];
  const featured = products.find((product) => product.id === room.productId) ?? products[0];

  return (
    <main className="page-shell social-page">
      <PageIntro eyebrow="SOCIAL COMMERCE" title="Live & community" description="Discover products through live sessions, creators and community posts." action={<span className="guardrail-pill">✦ Preview experience</span>} />

      <div className="social-layout">
        <section className="live-room panel">
          <div className="live-stage">
            {featured ? <Image src={featured.imageUrl} alt={featured.name} fill sizes="(max-width: 900px) 100vw, 60vw" /> : null}
            <div className="live-overlay">
              <span className="live-pill"><span /> LIVE</span>
              <div><strong>{room.title}</strong><small>{room.host} · {room.viewers} watching</small></div>
            </div>
          </div>
          <div className="live-room-body">
            <div className="room-tabs" role="tablist" aria-label="Live rooms">
              {rooms.map((item) => (
                <button type="button" role="tab" aria-selected={item.id === activeRoom} className={item.id === activeRoom ? "active" : ""} onClick={() => setActiveRoom(item.id)} key={item.id}>{item.title}</button>
              ))}
            </div>
            {featured ? (
              <div className="live-product">
                <div className="live-product-media"><Image src={featured.imageUrl} alt={featured.name} fill sizes="90px" /></div>
                <div><span className="section-kicker">PINNED PRODUCT</span><strong>{featured.name}</strong><small>{formatMoney(featured.price, currency)}</small></div>
                <Link className="btn-secondary small" href={`/product/${featured.id}`}>View product</Link>
              </div>
            ) : null}
            <div className="live-chat">
              <p><strong>Kigali Shopper</strong> Is this available in-store?</p>
              <p><strong>{room.host}</strong> Yes — add it to your basket during the session.</p>
              <button type="button" className="text-action" onClick={() => notify("Live checkout will open when the streaming service is connected.", "info")}>Join conversation</button>
            </div>
          </div>
        </section>

        <aside className="social-side">
          <section className="panel">
            <div className="panel-heading"><div><span className="section-kicker">UPCOMING</span><h2>More sessions</h2></div></div>
            <div className="room-list">
              {rooms.map((item) => (
                <button type="button" className={item.id === activeRoom ? "room-row active" : "room-row"} key={item.id} onClick={() => setActiveRoom(item.id)}>
                  <span className="room-status">{item.tag}</span>
                  <span><strong>{item.title}</strong><small>{item.host} · {item.viewers} watching</small></span>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          </section>
          <section className="panel creator-panel">
            <div className="panel-heading"><div><span className="section-kicker">CREATORS</span><h2>Trusted hosts</h2></div></div>
            <div className="creator-row"><span>ND</span><div><strong>Nova Digital</strong><small>Verified tech seller</small></div><button type="button" className="text-action" onClick={() => notify("Following is saved locally in the full social backend.", "info")}>Follow</button></div>
            <div className="creator-row"><span>HN</span><div><strong>Home Nova</strong><small>Home & living expert</small></div><button type="button" className="text-action" onClick={() => notify("Following is saved locally in the full social backend.", "info")}>Follow</button></div>
          </section>
        </aside>
      </div>

      <section className="community-section" id="community">
        <div className="section-heading"><div><span className="section-kicker">COMMUNITY</span><h2>From the feed</h2></div></div>
        <div className="post-grid">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <div className="post-author"><span>{post.author.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><strong>{post.author}</strong></div>
              <p>{post.body}</p>
              <div className="post-actions"><button type="button" onClick={() => notify("Like recorded for this demo.", "info")}>♡ {post.likes}</button><span>◇ {post.comments}</span></div>
            </article>
          ))}
        </div>
        <p className="admin-note">Live streaming, chat delivery, creator payouts and moderation require the social commerce backend.</p>
      </section>
    </main>
  );
}
