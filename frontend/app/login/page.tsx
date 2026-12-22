"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useStore } from "@/components/store-provider";
import { PageIntro } from "@/components/ui";
import type { DemoUser } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, notify } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<DemoUser["role"]>("Customer");

  function submit(event: FormEvent) {
    event.preventDefault();
    signIn(name.trim() || email.split("@")[0] || "Shopper", email.trim(), role);
    notify(`Welcome, ${name.trim() || "shopper"}!`, "success");
    router.push(role === "Seller" ? "/seller" : "/account");
  }

  return (
    <main className="page-shell auth-page">
      <PageIntro eyebrow="ACCOUNT ACCESS" title="Sign in" description="Use a demo profile to explore account, seller and order flows." />
      <div className="auth-layout">
        <section className="panel auth-card">
          <form className="auth-form" onSubmit={submit}>
            <label className="field"><span>Full name</span><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoComplete="name" /></label>
            <label className="field"><span>Email address</span><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
            <label className="field"><span>Password</span><input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Demo password" autoComplete="current-password" /></label>
            <label className="field"><span>Continue as</span><select value={role} onChange={(event) => setRole(event.target.value as DemoUser["role"])}><option value="Customer">Customer</option><option value="Seller">Seller</option></select></label>
            <button className="btn-primary full" type="submit">Continue</button>
          </form>
          <p className="auth-note">Demo sign-in keeps your name and email in this browser only. Your password is not stored or sent. Real authentication requires the JWT/OAuth2 backend flow.</p>
        </section>
        <aside className="auth-benefits">
          <div><span aria-hidden="true">◇</span><div><strong>One account, every market</strong><small>Physical goods, digital products and services.</small></div></div>
          <div><span aria-hidden="true">✦</span><div><strong>AI-assisted decisions</strong><small>Plans and comparisons you approve before checkout.</small></div></div>
          <div><span aria-hidden="true">✓</span><div><strong>Verified payments</strong><small>Mobile money and cards confirmed by providers.</small></div></div>
          <Link href="/shop">Or continue browsing →</Link>
        </aside>
      </div>
    </main>
  );
}
