"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  startTransition,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { demoProducts, fetchCatalog } from "@/lib/catalog";
import type {
  CartItem,
  DemoUser,
  Order,
  PaymentMethod,
  Product,
  ShippingAddress,
  Toast,
} from "@/lib/types";
import type { CurrencyCode } from "@/lib/format";

const STORAGE_KEY = "novamart.webapp.v1";

type PersistedState = {
  cart: CartItem[];
  wishlist: string[];
  compare: string[];
  orders: Order[];
  user: DemoUser | null;
  currency: CurrencyCode;
};

type CartLine = CartItem & { product: Product };

type StoreContextValue = PersistedState & {
  products: Product[];
  catalogLoading: boolean;
  hydrated: boolean;
  toasts: Toast[];
  cartLines: CartLine[];
  cartCount: number;
  cartSubtotal: number;
  notify: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: string) => void;
  addToCart: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  signIn: (name: string, email: string, role?: DemoUser["role"]) => void;
  signOut: () => void;
  placeOrder: (input: {
    address: ShippingAddress;
    paymentMethod: PaymentMethod;
    delivery: number;
  }) => Order | null;
};

const StoreContext = createContext<StoreContextValue | null>(null);

const defaultState: PersistedState = {
  cart: [],
  wishlist: [],
  compare: [],
  orders: [],
  user: null,
  currency: "RWF",
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(defaultState);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let restored: PersistedState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        restored = {
          cart: Array.isArray(parsed.cart) ? parsed.cart : [],
          wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
          compare: Array.isArray(parsed.compare) ? parsed.compare : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          user: parsed.user ?? null,
          currency: parsed.currency === "USD" ? "USD" : "RWF",
        };
      }
    } catch {
      // Corrupted local state should not prevent the storefront from loading.
    }
    startTransition(() => {
      if (restored) setState(restored);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCatalog(controller.signal)
      .then((items) => setProducts(items))
      .finally(() => {
        if (!controller.signal.aborted) setCatalogLoading(false);
      });
    return () => controller.abort();
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: Toast["tone"] = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((current) => [...current, { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((item) => item.id === productId);
      if (!product) return;
      if (product.kind === "service" || product.kind === "digital") {
        setState((current) => ({ ...current, cart: [...current.cart.filter((i) => i.productId !== productId), { productId, quantity: 1 }] }));
        notify(`${product.name} added to your basket.`);
        return;
      }
      setState((current) => {
        const existing = current.cart.find((item) => item.productId === productId);
        const nextQuantity = Math.min((existing?.quantity ?? 0) + quantity, Math.max(product.stock, 1));
        return {
          ...current,
          cart: existing
            ? current.cart.map((item) =>
                item.productId === productId ? { ...item, quantity: nextQuantity } : item,
              )
            : [...current.cart, { productId, quantity: nextQuantity }],
        };
      });
      notify(`${product.name} added to your basket.`);
    },
    [notify, products],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setState((current) => ({
      ...current,
      cart:
        quantity <= 0
          ? current.cart.filter((item) => item.productId !== productId)
          : current.cart.map((item) =>
              item.productId === productId ? { ...item, quantity } : item,
            ),
    }));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((current) => ({
      ...current,
      cart: current.cart.filter((item) => item.productId !== productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((current) => ({ ...current, cart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setState((current) => ({
        ...current,
        wishlist: current.wishlist.includes(productId)
          ? current.wishlist.filter((id) => id !== productId)
          : [...current.wishlist, productId],
      }));
    },
    [],
  );

  const toggleCompare = useCallback((productId: string) => {
    setState((current) => {
      const isSelected = current.compare.includes(productId);
      if (isSelected) {
        return { ...current, compare: current.compare.filter((id) => id !== productId) };
      }
      if (current.compare.length >= 4) return current;
      return { ...current, compare: [...current.compare, productId] };
    });
  }, []);

  const signIn = useCallback((name: string, email: string, role: DemoUser["role"] = "Customer") => {
    setState((current) => ({ ...current, user: { name, email, role } }));
  }, []);

  const signOut = useCallback(() => {
    setState((current) => ({ ...current, user: null }));
  }, []);

  const placeOrder = useCallback(
    ({ address, paymentMethod, delivery }: { address: ShippingAddress; paymentMethod: PaymentMethod; delivery: number }) => {
      const lines = state.cart
        .map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          return product ? { ...item, unitPrice: product.price, name: product.name, imageUrl: product.imageUrl } : null;
        })
        .filter((line): line is NonNullable<typeof line> => line !== null);
      if (lines.length === 0) return null;

      const subtotal = lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0);
      const order: Order = {
        id: `NVM-${Date.now().toString(36).toUpperCase()}`,
        reference: `NV${Date.now().toString().slice(-8)}`,
        createdAt: new Date().toISOString(),
        items: lines,
        subtotal,
        delivery,
        total: subtotal + delivery,
        address,
        paymentMethod,
        status: "Pending confirmation",
      };
      setState((current) => ({ ...current, orders: [order, ...current.orders], cart: [] }));
      notify("Order request recorded. Await payment confirmation.");
      return order;
    },
    [notify, products, state.cart],
  );

  const cartLines = useMemo(
    () =>
      state.cart
        .map((item) => {
          const product = products.find((entry) => entry.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter((line): line is CartLine => line !== null),
    [products, state.cart],
  );

  const cartCount = useMemo(
    () => cartLines.reduce((total, line) => total + line.quantity, 0),
    [cartLines],
  );

  const cartSubtotal = useMemo(
    () => cartLines.reduce((total, line) => total + line.product.price * line.quantity, 0),
    [cartLines],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      products,
      catalogLoading,
      hydrated,
      toasts,
      cartLines,
      cartCount,
      cartSubtotal,
      notify,
      dismissToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      toggleCompare,
      setCurrency: (currency) => setState((current) => ({ ...current, currency })),
      signIn,
      signOut,
      placeOrder,
    }),
    [
      state,
      products,
      catalogLoading,
      hydrated,
      toasts,
      cartLines,
      cartCount,
      cartSubtotal,
      notify,
      dismissToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      toggleCompare,
      signIn,
      signOut,
      placeOrder,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
