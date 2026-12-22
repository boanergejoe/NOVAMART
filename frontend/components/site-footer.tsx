import Image from "next/image";
import Link from "next/link";

const groups = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/shop" },
      { label: "Deals", href: "/deals" },
      { label: "Digital goods", href: "/digital" },
      { label: "Services", href: "/services" },
      { label: "Wishlist", href: "/wishlist" },
    ],
  },
  {
    title: "Intelligence",
    links: [
      { label: "Ask NOVA", href: "/assistant" },
      { label: "Autonomous agent", href: "/assistant#agent" },
      { label: "Compare products", href: "/compare" },
      { label: "Trust centre", href: "/trust" },
    ],
  },
  {
    title: "Sell & grow",
    links: [
      { label: "Seller center", href: "/seller" },
      { label: "Live shopping", href: "/social" },
      { label: "Community", href: "/social#community" },
      { label: "Admin portal", href: "/admin" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My orders", href: "/orders" },
      { label: "Profile", href: "/account" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label="NOVAMART home">
            <Image src="/novamart-logo-clear.png" alt="NOVAMART" width={900} height={311} />
          </Link>
          <p>Smarter Commerce. A Better Tomorrow.</p>
          <span className="footer-tagline">Shop • Sell • Grow • Global</span>
          <div className="footer-note">
            Demo experience: orders and payments shown here are local previews, not live transactions.
          </div>
        </div>
        {groups.map((group) => (
          <div className="footer-group" key={group.title}>
            <strong>{group.title}</strong>
            {group.links.map((link) => (
              <Link key={link.label} href={link.href}>{link.label}</Link>
            ))}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} NOVAMART. All rights reserved.</span>
        <span>Prototype build — verify trademark, domain and regulatory requirements before launch.</span>
      </div>
    </footer>
  );
}
