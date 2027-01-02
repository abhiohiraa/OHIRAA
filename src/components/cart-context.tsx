"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { convertInrToUsd, formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import styles from "./cart-drawer.module.css";

export type CartItem = {
  id: string;
  productId?: string;
  productSlug?: string;
  variantId?: string;
  sku?: string;
  options?: Record<string, string>;
  name: string;
  price: number;
  image: string;
  variant?: string;
  filter?: string;
  quantity: number;
  maxQuantity?: number;
  unavailable?: boolean;
  unavailableReason?: string;
};

type CartContextValue = {
  items: CartItem[];
  totalCount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  syncValidatedItems: (updates: Array<{
    id: string;
    price?: number;
    name?: string;
    image?: string;
    available: boolean;
    maxQuantity?: number | null;
    reason?: string;
  }>) => void;
};

const STORAGE_KEY = "ohiraa_cart_v3";
const LEGACY_STORAGE_KEY = "ohiraa_cart_v2";
const SESSION_KEY = "ohiraa_checkout_session_v1";
const CART_CHANGE_EVENT = "ohiraa-cart-change";
const EMPTY_CART: CartItem[] = [];
const PROMOS = [
  POLICY_SUMMARIES.shipping.shortSummary,
  POLICY_SUMMARIES.returns.shortSummary,
];

let cachedRaw: string | null = null;
let cachedSnapshot: CartItem[] = EMPTY_CART;

function subscribeCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_CHANGE_EVENT, callback);
  };
}

function getCartSnapshot(): CartItem[] {
  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEY);
    const isLegacy = !currentRaw;
    const raw = currentRaw ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_CART;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = Array.isArray(parsed)
      ? isLegacy
        ? parsed.map((item) => {
            const legacyItem = item as CartItem;
            return {
              ...legacyItem,
              price: typeof legacyItem.price === "number" ? convertInrToUsd(legacyItem.price) : 0,
            };
          })
        : parsed
      : EMPTY_CART;
    return cachedSnapshot;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCart(next: CartItem[]) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch {
    // ignore storage errors
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const live = items.filter(item => item.productSlug || item.variantId);
    let sessionKey = window.localStorage.getItem(SESSION_KEY);
    if (!live.length && !sessionKey) return;
    if (!sessionKey) { sessionKey = crypto.randomUUID(); window.localStorage.setItem(SESSION_KEY, sessionKey); }
    void fetch("/api/checkout/session", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({sessionKey,lifecycle:"cart",items:live}) }).catch(() => {});
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      items,
      totalCount,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem: (incoming, quantity = 1) => {
        const current = getCartSnapshot();
        const existing = current.find((item) => item.id === incoming.id);
        const next = existing
          ? current.map((item) =>
              item.id === incoming.id
                ? {
                    ...item,
                    price: incoming.price,
                    image: incoming.image,
                    quantity:
                      incoming.maxQuantity !== undefined
                        ? Math.min(incoming.maxQuantity, item.quantity + quantity)
                        : item.quantity + quantity,
                  }
                : item,
            )
          : [...current, { ...incoming, quantity }];
        writeCart(next);
        setIsOpen(true);
      },
      updateQuantity: (id, delta) => {
        const current = getCartSnapshot();
        const next = current
          .map((item) => {
            if (item.id !== id) return item;
            const nextQty = item.quantity + delta;
            if (delta > 0 && typeof item.maxQuantity === "number") {
              return { ...item, quantity: Math.min(item.maxQuantity, nextQty) };
            }
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0);
        writeCart(next);
      },
      removeItem: (id) => {
        const next = getCartSnapshot().filter((item) => item.id !== id);
        writeCart(next);
      },
      syncValidatedItems: (updates) => {
        if (!updates.length) return;
        const map = new Map(updates.map((u) => [u.id, u]));
        const current = getCartSnapshot();
        let changed = false;
        const next = current.map((item) => {
          const u = map.get(item.id);
          if (!u) return item;
          const nextPrice = typeof u.price === "number" ? u.price : item.price;
          const nextMax = typeof u.maxQuantity === "number" ? u.maxQuantity : undefined;
          const nextUnavailable = !u.available;
          const nextReason = u.reason;
          const nextName = u.name ?? item.name;
          const nextImage = u.image ?? item.image;
          if (
            nextPrice !== item.price ||
            nextMax !== item.maxQuantity ||
            nextUnavailable !== item.unavailable ||
            nextReason !== item.unavailableReason ||
            nextName !== item.name ||
            nextImage !== item.image
          ) {
            changed = true;
            return {
              ...item,
              price: nextPrice,
              name: nextName,
              image: nextImage,
              maxQuantity: nextMax,
              unavailable: nextUnavailable,
              unavailableReason: nextReason,
            };
          }
          return item;
        });
        if (changed) writeCart(next);
      },
    };
  }, [items, isOpen]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem } = useCart();
  const [giftBox, setGiftBox] = useState(false);
  const [promoIndex, setPromoIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const itemsSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = itemsSubtotal + (giftBox && items.length > 0 ? 16 : 0);

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeCart();
      }}
    >
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Shopping Cart">
        <header className={styles.header}>
          <h2>Shopping Cart</h2>
          <button type="button" className={styles.closeBtn} aria-label="Close shopping cart" onClick={closeCart}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        <div className={styles.promoBanner}>
          <p>{PROMOS[promoIndex]}</p>
          <div className={styles.promoDots} aria-label="Delivery offers">
            {PROMOS.map((promo, index) => (
              <button
                key={promo}
                type="button"
                aria-label={`Show offer ${index + 1}`}
                aria-pressed={promoIndex === index}
                className={promoIndex === index ? styles.promoDotActive : ""}
                onClick={() => setPromoIndex(index)}
              />
            ))}
          </div>
        </div>

        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Your shopping cart is currently empty.</p>
              <Link href="/rings" className={styles.emptyLink} onClick={closeCart}>
                Explore Rings
              </Link>
            </div>
          ) : (
            <div className={styles.itemList}>
              {items.map((item) => (
                <article className={styles.itemRow} key={item.id}>
                  <div className={styles.itemThumb}>
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="108px"
                      style={item.filter ? { filter: item.filter } : undefined}
                    />
                  </div>
                  <div className={styles.itemInfo}>
                    <h3 className={styles.itemTitle}>{item.name}</h3>
                    {item.variant && <p className={styles.itemVariant}>{item.variant}</p>}
                    {item.unavailable && (
                      <p className={styles.itemVariant} style={{ color: "#8c1f35", fontWeight: 500 }}>
                        {item.unavailableReason || "Unavailable"}
                      </p>
                    )}
                    <p className={styles.itemPrice}>{formatUsd(item.price)}</p>
                    <div className={styles.itemActions}>
                      <div className={styles.qtyBox} aria-label={`Quantity for ${item.name}`}>
                        <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, 1)}>+</button>
                      </div>
                      <button type="button" className={styles.removeBtn} onClick={() => removeItem(item.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <footer className={styles.footer}>
          <label className={styles.giftRow}>
            <input type="checkbox" checked={giftBox} onChange={(event) => setGiftBox(event.target.checked)} />
            <span>Add a Jewellery Box (+$16)</span>
          </label>
          <div className={styles.subtotalRow}>
            <span>Subtotal</span>
            <span>{formatUsd(subtotal)}</span>
          </div>
          <div className={styles.ctaRow}>
            <Link href="/cart" className={styles.viewCartBtn} onClick={closeCart}>
              VIEW SHOPPING CART
            </Link>
            <Link href="/checkout" className={styles.checkoutBtn} onClick={closeCart}>
              CHECK OUT
            </Link>
          </div>
        </footer>
      </aside>
    </div>
  );
}
