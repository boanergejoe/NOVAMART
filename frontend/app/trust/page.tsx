import Link from "next/link";
import { PageIntro, Panel } from "@/components/ui";

const providers = [
  { name: "MTN MoMo", detail: "Mobile wallet confirmation on the customer's device.", icon: "◉" },
  { name: "Airtel Money", detail: "Wallet debit verified through a provider callback.", icon: "◎" },
  { name: "Visa", detail: "Card authorization handled on a secure hosted page.", icon: "▤" },
  { name: "Mastercard", detail: "Tokenized checkout with no CVV stored by NOVAMART.", icon: "▥" },
];

const protections = [
  { title: "Server-side verification", body: "Payments are trusted only after signed provider callbacks. The webapp never marks an order paid from a browser event.", icon: "✓" },
  { title: "AI approval boundary", body: "NOVA prepares carts and recommendations. Payments, refunds and transfers always require explicit user action and permissions.", icon: "✦" },
  { title: "Buyer protection", body: "Clear order states, dispute paths and refund review before any money moves back to a customer.", icon: "◇" },
  { title: "Data minimization", body: "Raw card details and CVV are never collected or stored in the webapp. Sensitive data stays with licensed providers.", icon: "▣" },
];

export default function TrustPage() {
  return (
    <main className="page-shell trust-page">
      <PageIntro eyebrow="TRUST CENTRE" title="Commerce you can verify" description="How NOVAMART approaches payments, safety, AI boundaries and global expansion." />

      <section className="trust-hero">
        <div><span className="section-kicker">THE PROMISE</span><h2>Smarter Commerce. A Better Tomorrow.</h2><p>We designed the experience so customers can discover, decide and transact with confidence — while people stay in control of money and consent.</p></div>
        <Link className="btn-secondary" href="/assistant">See NOVA guardrails →</Link>
      </section>

      <section className="trust-section">
        <div className="section-heading"><div><span className="section-kicker">PAYMENT FOUNDATION</span><h2>Built for Rwanda, ready for the world</h2></div></div>
        <div className="provider-grid">
          {providers.map((provider) => (
            <article className="provider-card" key={provider.name}>
              <span className="provider-icon" aria-hidden="true">{provider.icon}</span>
              <strong>{provider.name}</strong>
              <p>{provider.detail}</p>
            </article>
          ))}
        </div>
        <p className="admin-note">Provider availability, marketplace split payments and settlement require commercial agreements, credentials and regulatory review. The buttons in this prototype do not charge money.</p>
      </section>

      <section className="trust-section">
        <div className="section-heading"><div><span className="section-kicker">SAFETY BY DESIGN</span><h2>Controls behind the experience</h2></div></div>
        <div className="protection-grid">
          {protections.map((item) => (
            <Panel key={item.title}>
              <span className="protection-icon" aria-hidden="true">{item.icon}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="trust-section">
        <div className="trust-columns">
          <Panel title="Logistics & fulfilment" eyebrow="OPERATIONS">
            <p>Order states move from confirmation to delivery with tracked hand-offs. Logistics partners, warehouse routing and last-mile updates connect through the logistics engine.</p>
            <Link href="/orders">See order tracking →</Link>
          </Panel>
          <Panel title="Global by design" eyebrow="EXPANSION">
            <p>Currency display, multi-vendor stores, digital goods and services are represented in the interface. Local payments, tax, language and compliance must be configured per market before launch.</p>
            <Link href="/categories">Explore categories →</Link>
          </Panel>
        </div>
      </section>

      <section className="brand-note">
        <span>NOVAMART™</span>
        <p>Smarter Commerce. A Better Tomorrow.</p>
        <small>Trademark, company registration, domain ownership and licences are not verified in this prototype.</small>
      </section>
    </main>
  );
}
