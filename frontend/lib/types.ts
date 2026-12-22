export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  category: string;
  imageUrl: string;
  featured: boolean;
  stock: number;
  seller: string;
  sellerRating: number;
  badges?: string[];
  kind?: "physical" | "digital" | "service";
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type ShippingAddress = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  note?: string;
};

export type PaymentMethod = "mtn-momo" | "airtel-money" | "card" | "bank";

export type OrderStatus =
  | "Pending confirmation"
  | "Confirmed"
  | "Preparing"
  | "In transit"
  | "Delivered"
  | "Cancelled";

export type Order = {
  id: string;
  createdAt: string;
  items: Array<CartItem & { unitPrice: number; name: string; imageUrl: string }>;
  subtotal: number;
  delivery: number;
  total: number;
  address: ShippingAddress;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  reference: string;
};

export type DemoUser = {
  name: string;
  email: string;
  role: "Customer" | "Seller";
};

export type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: Product[];
  plan?: ShoppingPlan;
};

export type PlanItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  reason: string;
};

export type ShoppingPlan = {
  title: string;
  summary: string;
  items: PlanItem[];
  budget: number;
  total: number;
  savings: number;
};

export type Toast = {
  id: string;
  message: string;
  tone: "success" | "info" | "error";
};
