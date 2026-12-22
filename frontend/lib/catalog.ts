import type { Product } from "./types";

const img = (id: string, width = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

type Seed = Omit<Product, "rating" | "reviewCount" | "featured" | "stock" | "sellerRating"> &
  Partial<Pick<Product, "rating" | "reviewCount" | "featured" | "stock" | "sellerRating">>;

function seed(items: Seed[]): Product[] {
  return items.map((item, index) => ({
    rating: 4.6 + ((index * 3) % 4) / 10,
    reviewCount: 34 + index * 17,
    featured: index % 5 === 0,
    stock: 4 + ((index * 7) % 40),
    sellerRating: 4.5 + ((index * 2) % 5) / 10,
    ...item,
  }));
}

/**
 * Demo catalog used when the NestJS API is unavailable. Product images are
 * loaded from Unsplash through the configured next/image remote pattern.
 */
export const demoProducts: Product[] = seed([
  {
    id: "1",
    name: "NovaSound Pro",
    description: "Premium wireless headphones with adaptive noise cancellation and 30-hour battery life.",
    price: 84500,
    compareAt: 99000,
    category: "Audio",
    imageUrl: img("photo-1505740420928-5e560c06d30e"),
    seller: "Nova Digital",
    badges: ["Best seller", "Free delivery"],
  },
  {
    id: "2",
    name: "Classic Minimal Watch",
    description: "A timeless everyday watch with a brushed steel case and sapphire crystal.",
    price: 42000,
    compareAt: 52500,
    category: "Accessories",
    imageUrl: img("photo-1523275335684-37898b6baf30"),
    seller: "Kigali Styles",
  },
  {
    id: "3",
    name: "Smart Coffee Maker",
    description: "Connected brewing with precise temperature control and a mobile companion app.",
    price: 68900,
    category: "Home & Kitchen",
    imageUrl: img("photo-1495474472287-4d71bcdd2085"),
    seller: "Home Nova",
    badges: ["Smart home"],
  },
  {
    id: "4",
    name: "NovaFit Smart Watch",
    description: "Health, fitness and everyday connectivity in a lightweight aluminum body.",
    price: 79900,
    compareAt: 94000,
    category: "Wearables",
    imageUrl: img("photo-1546868871-7041f2a55e12"),
    seller: "Nova Digital",
  },
  {
    id: "5",
    name: "Velocity Runner Sneakers",
    description: "Responsive everyday runners with breathable knit uppers and cushioned soles.",
    price: 56500,
    compareAt: 68000,
    category: "Fashion",
    imageUrl: img("photo-1542291026-7eec264c27ff"),
    seller: "Urban Step",
    badges: ["Trending"],
  },
  {
    id: "6",
    name: "Nova X5 Smartphone",
    description: "A bright 120Hz display, triple camera system and all-day battery.",
    price: 385000,
    category: "Phones & Tablets",
    imageUrl: img("photo-1511707171634-5f897ff02aa9"),
    seller: "Nova Digital",
    badges: ["Verified seller"],
  },
  {
    id: "7",
    name: "Studio 14 Laptop",
    description: "A slim 14-inch laptop built for study, coding and creative work.",
    price: 690000,
    compareAt: 745000,
    category: "Computers",
    imageUrl: img("photo-1517336714731-489689fd1ca8"),
    seller: "Tech Hub RW",
    badges: ["Top rated"],
  },
  {
    id: "8",
    name: "Frame Pro Mirrorless Camera",
    description: "Compact mirrorless camera with 4K video and fast autofocus.",
    price: 940000,
    category: "Photography",
    imageUrl: img("photo-1526170375885-4d8ecf77b99f"),
    seller: "Lens House",
  },
  {
    id: "9",
    name: "Lounge Armchair",
    description: "A modern armchair with a solid oak frame and soft woven upholstery.",
    price: 215000,
    category: "Home & Living",
    imageUrl: img("photo-1503602642458-232111445657"),
    seller: "Home Nova",
  },
  {
    id: "10",
    name: "Pulse Bluetooth Speaker",
    description: "Room-filling sound, waterproof casing and 18 hours of playback.",
    price: 74000,
    compareAt: 89000,
    category: "Audio",
    imageUrl: img("photo-1608043152269-423dbba4e7e1"),
    seller: "Nova Digital",
  },
  {
    id: "11",
    name: "Everyday Sunglasses",
    description: "UV400 lenses in a lightweight acetate frame with a carry case.",
    price: 28000,
    category: "Accessories",
    imageUrl: img("photo-1572635196237-14b3f281503f"),
    seller: "Kigali Styles",
  },
  {
    id: "12",
    name: "Trail Outdoor Backpack",
    description: "A 28-liter weather-resistant backpack with a padded laptop sleeve.",
    price: 46500,
    category: "Fashion",
    imageUrl: img("photo-1553062407-98eeb64c6a62"),
    seller: "Urban Step",
  },
  {
    id: "13",
    name: "Mechanical Keyboard 75",
    description: "A compact hot-swappable keyboard with tactile switches and RGB backlighting.",
    price: 89000,
    category: "Computers",
    imageUrl: img("photo-1587829741301-dc798b83add3"),
    seller: "Tech Hub RW",
  },
  {
    id: "14",
    name: "Ergo Wireless Mouse",
    description: "Silent clicks, six programmable buttons and a comfortable contoured grip.",
    price: 32000,
    category: "Computers",
    imageUrl: img("photo-1527864550417-7fd91fc51a46"),
    seller: "Tech Hub RW",
  },
  {
    id: "15",
    name: "Cloud Modular Sofa",
    description: "A two-seat modular sofa with removable, washable covers.",
    price: 520000,
    compareAt: 590000,
    category: "Home & Living",
    imageUrl: img("photo-1586023492125-27b2c045efd7"),
    seller: "Home Nova",
    badges: ["Made to order"],
  },
  {
    id: "16",
    name: "Daily Skincare Set",
    description: "A gentle cleanser, vitamin C serum and moisturizer for everyday routines.",
    price: 38000,
    category: "Beauty",
    imageUrl: img("photo-1556228578-0d85b1a4d571"),
    seller: "Glow Lab",
  },
  {
    id: "17",
    name: "Signature Eau de Parfum",
    description: "A warm, long-lasting fragrance with citrus and woody notes.",
    price: 59000,
    category: "Beauty",
    imageUrl: img("photo-1541643600914-78b084683601"),
    seller: "Glow Lab",
  },
  {
    id: "18",
    name: "Nova Tab 10",
    description: "A 10-inch tablet for reading, classes, notes and entertainment.",
    price: 265000,
    category: "Phones & Tablets",
    imageUrl: img("photo-1544244015-0df4b3ffc6b0"),
    seller: "Nova Digital",
  },
  {
    id: "19",
    name: "Court Leather Sneakers",
    description: "Clean, versatile leather sneakers with a cushioned insole.",
    price: 78000,
    category: "Fashion",
    imageUrl: img("photo-1549298916-b41d501d3772"),
    seller: "Urban Step",
  },
  {
    id: "20",
    name: "Chef's Kitchen Bundle",
    description: "A curated set of pans, utensils and prep boards for a new kitchen.",
    price: 148000,
    compareAt: 172000,
    category: "Home & Kitchen",
    imageUrl: img("photo-1556911220-bff31c812dba"),
    seller: "Home Nova",
    badges: ["Bundle & save"],
  },
  {
    id: "digital-1",
    name: "Nova Commerce Playbook (eBook)",
    description: "A practical digital guide to launching and growing an online store in Africa.",
    price: 12000,
    category: "Digital products",
    imageUrl: img("photo-1544947950-fa07a98d237f"),
    seller: "NOVAMART Academy",
    stock: 999,
    kind: "digital",
    badges: ["Instant download"],
  },
  {
    id: "digital-2",
    name: "Brand Identity Template Kit",
    description: "Editable logo, color and social templates for small businesses.",
    price: 25000,
    category: "Digital products",
    imageUrl: img("photo-1558655146-d09347e92766"),
    seller: "Creative Studio",
    stock: 999,
    kind: "digital",
  },
  {
    id: "service-1",
    name: "Store Setup Consultation",
    description: "A 60-minute session to plan your catalog, pricing and launch checklist.",
    price: 45000,
    category: "Professional services",
    imageUrl: img("photo-1556761175-b413da4baf72"),
    seller: "NOVAMART Experts",
    stock: 20,
    kind: "service",
    badges: ["Verified expert"],
  },
  {
    id: "service-2",
    name: "Product Photography Session",
    description: "Studio-style product images delivered within 48 hours.",
    price: 85000,
    category: "Professional services",
    imageUrl: img("photo-1492691527719-9d1e07e534b4"),
    seller: "Lens House",
    stock: 10,
    kind: "service",
  },
]);

export const categories = [
  { name: "Phones & Tablets", icon: "▯", style: "art-blue" },
  { name: "Computers", icon: "▰", style: "art-orange" },
  { name: "Fashion", icon: "◆", style: "art-purple" },
  { name: "Home & Living", icon: "⌂", style: "art-green" },
  { name: "Audio", icon: "◖", style: "art-blue" },
  { name: "Beauty", icon: "✿", style: "art-purple" },
  { name: "Digital products", icon: "◇", style: "art-orange" },
  { name: "Professional services", icon: "✦", style: "art-green" },
];

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function normalizeApiProduct(raw: Record<string, unknown>, index: number): Product | null {
  if (typeof raw.id !== "string" || typeof raw.name !== "string") return null;
  const price = Number(raw.price);
  if (!Number.isFinite(price)) return null;
  return {
    id: raw.id,
    name: raw.name,
    description: typeof raw.description === "string" ? raw.description : "",
    price,
    compareAt: raw.compareAt == null ? undefined : Number(raw.compareAt),
    rating: typeof raw.rating === "number" ? raw.rating : 4.6,
    reviewCount: typeof raw.reviewCount === "number" ? raw.reviewCount : 0,
    category: typeof raw.category === "string" ? raw.category : "Other",
    imageUrl:
      typeof raw.imageUrl === "string"
        ? raw.imageUrl.startsWith("/uploads/")
          ? `${apiUrl}${raw.imageUrl}`
          : raw.imageUrl
        : demoProducts[index % demoProducts.length].imageUrl,
    featured: Boolean(raw.featured),
    stock: typeof raw.stock === "number" ? raw.stock : 10,
    seller: typeof raw.seller === "string" ? raw.seller : "Marketplace seller",
    sellerRating: typeof raw.sellerRating === "number" ? raw.sellerRating : 4.7,
  };
}

export async function fetchCatalog(signal?: AbortSignal): Promise<Product[]> {
  try {
    const response = await fetch(`${apiUrl}/api/products`, { signal, cache: "no-store" });
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    const payload = (await response.json()) as unknown;
    if (!Array.isArray(payload)) throw new Error("Unexpected catalog response");
    const apiProducts = payload
      .map((entry, index) =>
        entry && typeof entry === "object" ? normalizeApiProduct(entry as Record<string, unknown>, index) : null,
      )
      .filter((entry): entry is Product => entry !== null);
    if (apiProducts.length === 0) return demoProducts;
    // Prefer live DB products; keep demo-only items (not seeded in DB) to avoid duplicates.
    const apiNames = new Set(apiProducts.map((p) => p.name.toLowerCase()));
    const extras = demoProducts.filter((p) => !apiNames.has(p.name.toLowerCase()));
    return [...apiProducts, ...extras];
  } catch {
    return demoProducts;
  }
}

export function productCountByCategory(products: Product[]) {
  const counts = new Map<string, number>();
  for (const product of products) counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  return counts;
}
