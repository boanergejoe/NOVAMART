"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useStore } from "@/components/store-provider";
import { PageIntro } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import type { AssistantMessage, Product, ShoppingPlan } from "@/lib/types";

const examples = [
  "Build a home office under 250000 RWF",
  "Find headphones under 90000 RWF",
  "Compare a laptop and a tablet for study",
  "Prepare a skincare routine under 80000 RWF",
];

const categoryHints: Array<{ test: RegExp; category: string }> = [
  { test: /headphone|audio|speaker|sound/i, category: "Audio" },
  { test: /phone|tablet|mobile/i, category: "Phones & Tablets" },
  { test: /laptop|computer|keyboard|mouse|work|office|study/i, category: "Computers" },
  { test: /watch|wearable|fitness/i, category: "Wearables" },
  { test: /shoe|sneaker|fashion|bag|backpack/i, category: "Fashion" },
  { test: /home|kitchen|sofa|chair|furniture/i, category: "Home & Living" },
  { test: /beauty|skin|skincare|perfume|fragrance/i, category: "Beauty" },
  { test: /ebook|digital|template|download/i, category: "Digital products" },
  { test: /service|consult|photo|booking/i, category: "Professional services" },
];

function nextId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function detectCategory(text: string) {
  return categoryHints.find((hint) => hint.test.test(text))?.category ?? null;
}

function parseBudget(text: string) {
  const cleaned = text.replace(/,/g, "");
  const match = cleaned.match(/\b\d{4,9}\b/);
  if (!match) return null;
  const value = Number(match[0]);
  return /\$|usd/i.test(text) && value < 20000 ? value * 1350 : value;
}

function buildPlan(text: string, explicitBudget: number, products: Product[]): ShoppingPlan | null {
  const category = detectCategory(text);
  const parsed = parseBudget(text);
  const budget = parsed ?? explicitBudget;
  let candidates = products.filter((product) => product.stock > 0 && product.price <= budget);
  if (category) {
    const focused = candidates.filter((product) => product.category === category);
    if (focused.length > 0) candidates = focused;
  }
  if (candidates.length === 0) return null;

  const selected = candidates.sort((a, b) => b.rating - a.rating || a.price - b.price).slice(0, 3);
  const total = selected.reduce((sum, product) => sum + product.price, 0);
  const savings = selected.reduce((sum, product) => sum + (product.compareAt && product.compareAt > product.price ? product.compareAt - product.price : 0), 0);

  return {
    title: category ? `${category} shortlist` : "Best-value shortlist",
    summary: `Selected ${selected.length} well-rated option${selected.length === 1 ? "" : "s"} within your budget.`,
    budget,
    total,
    savings,
    items: selected.map((product) => ({
      productId: product.id,
      name: product.name,
      quantity: 1,
      unitPrice: product.price,
      reason: product.category === category ? `Matches your ${category.toLowerCase()} request` : "Strong rating and price fit",
    })),
  };
}

function createReply(text: string, budget: number, products: Product[]): AssistantMessage {
  const plan = buildPlan(text, budget, products);
  const related = plan
    ? plan.items.map((item) => products.find((product) => product.id === item.productId)).filter((product): product is Product => Boolean(product))
    : [];
  return {
    id: nextId(),
    role: "assistant",
    text: plan
      ? `I prepared “${plan.title}” from ${related.length} option${related.length === 1 ? "" : "s"}. Nothing has been purchased — review the plan and approve it if you want these items in your basket.`
      : "I couldn't find a matching set within that budget. Try a higher amount or a broader description, or browse the marketplace directly.",
    products: related,
    plan: plan ?? undefined,
  };
}

export default function AssistantPage() {
  const { products, addToCart, notify } = useStore();
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi, I'm NOVA. Tell me what you need and your budget. I'll compare the catalog and prepare a cart for your approval — I never pay, refund or transfer money on my own.",
    },
  ]);
  const [input, setInput] = useState("");
  const [budget, setBudget] = useState(150000);
  const [approved, setApproved] = useState(false);
  const [thinking, setThinking] = useState(false);

  function send(text: string) {
    const prompt = text.trim();
    if (!prompt || thinking) return;
    const userMessage: AssistantMessage = { id: nextId(), role: "user", text: prompt };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setApproved(false);
    setThinking(true);
    window.setTimeout(() => {
      setMessages((current) => [...current, createReply(prompt, budget, products)]);
      setThinking(false);
    }, 350);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  function approve(plan: ShoppingPlan) {
    plan.items.forEach((item) => addToCart(item.productId, item.quantity));
    notify("Approved plan added to your basket.");
    setApproved(false);
  }

  return (
    <main className="page-shell assistant-page">
      <PageIntro
        eyebrow="AI COMMERCE ENGINE"
        title="Ask NOVA"
        description="Describe the outcome you want. NOVA researches options and prepares a plan — you stay in control."
        action={<span className="guardrail-pill">✦ Approval required</span>}
      />

      <div className="assistant-layout">
        <section className="chat-panel panel">
          <div className="chat-header">
            <span className="nova-avatar">✦</span>
            <div><strong>NOVA assistant</strong><small>Planning mode · no transactions</small></div>
            <span className="online-dot" aria-label="Assistant ready" />
          </div>

          <div className="chat-thread" aria-live="polite">
            {messages.map((message) => (
              <div className={`chat-message ${message.role}`} key={message.id}>
                <span className="message-avatar" aria-hidden="true">{message.role === "assistant" ? "✦" : "YOU"}</span>
                <div className="message-body">
                  <p>{message.text}</p>
                  {message.plan ? (
                    <div className="plan-card" id="agent">
                      <div className="plan-head">
                        <div><span className="section-kicker">SHOPPING PLAN</span><h3>{message.plan.title}</h3><p>{message.plan.summary}</p></div>
                        <div className="plan-budget"><small>Budget</small><strong>{formatMoney(message.plan.budget)}</strong></div>
                      </div>
                      <div className="plan-items">
                        {message.plan.items.map((item) => (
                          <div className="plan-item" key={item.productId}>
                            {(() => {
                              const product = products.find((entry) => entry.id === item.productId);
                              return product ? (
                                <div className="plan-media"><Image src={product.imageUrl} alt={product.name} fill sizes="70px" /></div>
                              ) : <div className="plan-media" />;
                            })()}
                            <div><Link href={`/product/${item.productId}`}>{item.name}</Link><small>{item.reason}</small></div>
                            <strong>{formatMoney(item.unitPrice)}</strong>
                          </div>
                        ))}
                      </div>
                      <div className="plan-foot">
                        <div><span>Plan total <strong>{formatMoney(message.plan.total)}</strong></span>{message.plan.savings > 0 ? <span className="saving-pill">Saves {formatMoney(message.plan.savings)}</span> : null}</div>
                        <label className="consent-row compact">
                          <input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} />
                          <span>I approve adding these items to my basket</span>
                        </label>
                        <button className="btn-primary small" type="button" disabled={!approved} onClick={() => approve(message.plan!)}>Add approved items</button>
                      </div>
                      <p className="plan-note">No payment is made. Final price, stock and delivery are confirmed at checkout.</p>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {thinking ? <div className="chat-message assistant"><span className="message-avatar">✦</span><div className="message-body"><p>Comparing products…</p></div></div> : null}
          </div>

          <form className="chat-input" onSubmit={submit}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="e.g. Build a study setup under 200000 RWF" aria-label="Message NOVA" />
            <button className="btn-primary" type="submit" disabled={!input.trim() || thinking}>Send</button>
          </form>
        </section>

        <aside className="assistant-side">
          <section className="panel assistant-controls">
            <div className="panel-heading"><div><span className="section-kicker">AGENT CONTROLS</span><h2>Set the boundaries</h2></div></div>
            <label className="field"><span>Maximum budget (RWF)</span><input type="number" min={1000} step={1000} value={budget} onChange={(event) => setBudget(Math.max(1000, Number(event.target.value)))} /></label>
            <div className="example-prompts">
              <span>Try an example</span>
              {examples.map((example) => <button type="button" key={example} onClick={() => send(example)}>{example}</button>)}
            </div>
          </section>

          <section className="panel guardrail-panel">
            <div className="panel-heading"><div><span className="section-kicker">SAFETY GUARDRAILS</span><h2>You stay in charge</h2></div></div>
            <ul className="guardrail-list">
              <li><span aria-hidden="true">✓</span><div><strong>Explicit approval</strong><small>Nothing enters your basket until you confirm.</small></div></li>
              <li><span aria-hidden="true">✓</span><div><strong>No autonomous payments</strong><small>NOVA cannot pay, refund or transfer funds.</small></div></li>
              <li><span aria-hidden="true">✓</span><div><strong>Traceable suggestions</strong><small>Every plan item links back to a product and seller.</small></div></li>
              <li><span aria-hidden="true">✓</span><div><strong>Provider verification</strong><small>Live payments require server-side confirmation.</small></div></li>
            </ul>
          </section>

          <section className="panel assistant-links">
            <h2>Keep exploring</h2>
            <Link href="/shop">Browse the catalog <span>→</span></Link>
            <Link href="/compare">Compare products <span>→</span></Link>
            <Link href="/trust">Read the trust centre <span>→</span></Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
