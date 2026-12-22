import type { PaymentMethod } from "./types";

export type CurrencyCode = "RWF" | "USD";

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  "mtn-momo": "MTN MoMo",
  "airtel-money": "Airtel Money",
  card: "Visa / Mastercard",
  bank: "Bank transfer",
};

const rates: Record<CurrencyCode, number> = {
  RWF: 1,
  USD: 1 / 1350,
};

export function convert(amountInRwf: number, currency: CurrencyCode) {
  return amountInRwf * rates[currency];
}

export function formatMoney(amountInRwf: number, currency: CurrencyCode = "RWF") {
  const value = Math.round(convert(amountInRwf, currency));
  const formatted = Math.abs(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = value < 0 ? "-" : "";
  return currency === "USD" ? `${sign}$${formatted}` : `${sign}RWF ${formatted}`;
}

export function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function discountPercent(price: number, compareAt?: number) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
