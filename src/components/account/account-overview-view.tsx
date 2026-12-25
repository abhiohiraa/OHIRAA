"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-context";
import { readWishlist, type SavedItem } from "@/components/saved-items-page";
import { StorefrontProductCard } from "@/components/storefront-product-card";
import { ORDER_STATUS_LABELS } from "@/lib/account/config";
import type { OrderRecord } from "@/lib/account/types";
import { findExactProductBySlug } from "@/lib/collection-catalogs";
import { formatUsd } from "@/lib/currency";
import { AccountNavIcon } from "./account-icons";
import styles from "./account.module.css";
import productStyles from "@/components/product-pages.module.css";

function formatShortDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AccountOverviewView({
  firstName,
  isAuthenticated = false,
  orders,
  addressCount,
}: {
  firstName?: string;
  isAuthenticated?: boolean;
  orders: OrderRecord[];
  addressCount: number;
}) {
  const { addItem } = useCart();
  const [wishlist, setWishlist] = useState<SavedItem[]>([]);

  useEffect(() => {
    const sync = () => setWishlist(readWishlist());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("ohiraa-wishlist-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("ohiraa-wishlist-change", sync);
    };
  }, []);

  const recentOrders = orders.slice(0, 2);
  const previewWishlist = wishlist.slice(0, 4);

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Account Overview</p>
        <h1 className={styles.pageTitle}>
          {isAuthenticated
            ? firstName
              ? `Welcome back, ${firstName}`
              : "Welcome back"
            : "Your OHIRAA Account"}
        </h1>
        <p className={styles.pageLead}>
          {isAuthenticated
            ? "Your personal space to manage your OHIRAA jewellery journey."
            : "Sign in to manage your orders, saved jewellery and personal details."}
        </p>
        {!isAuthenticated && (
          <div className={styles.btnRow}>
            <Link href="/account/login" className={styles.primaryBtn}>Sign In</Link>
            <Link href="/account/register" className={styles.secondaryBtn}>Create Account</Link>
          </div>
        )}
      </header>

      <section aria-label="Quick access">
        <div className={styles.quickGrid}>
          <Link href="/account/orders" className={styles.quickCard}>
            <div className={styles.quickCardTop}>
              <AccountNavIcon name="orders" />
              <span className={styles.quickCount}>{orders.length}</span>
            </div>
            <h3>My Orders</h3>
            <p>View and track your purchases.</p>
            <span className={styles.quickCardArrow}>Open →</span>
          </Link>

          <Link href="/account/wishlist" className={styles.quickCard}>
            <div className={styles.quickCardTop}>
              <AccountNavIcon name="wishlist" />
              <span className={styles.quickCount}>{wishlist.length}</span>
            </div>
            <h3>Wishlist</h3>
            <p>Discover your saved pieces.</p>
            <span className={styles.quickCardArrow}>Open →</span>
          </Link>

          <Link href="/account/addresses" className={styles.quickCard}>
            <div className={styles.quickCardTop}>
              <AccountNavIcon name="addresses" />
              <span className={styles.quickCount}>{addressCount}</span>
            </div>
            <h3>Address Book</h3>
            <p>Manage delivery addresses.</p>
            <span className={styles.quickCardArrow}>Open →</span>
          </Link>

          <Link href="/account/profile" className={styles.quickCard}>
            <div className={styles.quickCardTop}>
              <AccountNavIcon name="profile" />
            </div>
            <h3>Personal Details</h3>
            <p>Update your account information.</p>
            <span className={styles.quickCardArrow}>Open →</span>
          </Link>
        </div>
      </section>

      <section className={styles.subSection} aria-labelledby="recent-orders-heading">
        <div className={styles.subSectionHead}>
          <h2 id="recent-orders-heading">Recent Orders</h2>
          <Link href="/account/orders" className={styles.textLink}>View all orders</Link>
        </div>
        {recentOrders.length > 0 ? (
          <div className={styles.orderList}>
            {recentOrders.map((order) => {
              const firstItem = order.items?.[0];
              return (
                <article className={styles.orderCard} key={order.id}>
                  <div className={styles.orderCardHead}>
                    <div className={styles.orderMetaGroup}>
                      <div className={styles.orderMetaItem}>
                        <span>Order</span>
                        <strong>{order.order_number}</strong>
                      </div>
                      <div className={styles.orderMetaItem}>
                        <span>Date</span>
                        <strong>{formatShortDate(order.created_at)}</strong>
                      </div>
                      <div className={styles.orderMetaItem}>
                        <span>Total</span>
                        <strong>{formatUsd(order.total_amount)}</strong>
                      </div>
                    </div>
                    <span className={styles.statusBadge}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
                  </div>
                  <div className={styles.orderBody}>
                    <div className={styles.orderItemPreview}>
                      {firstItem?.product_image && (
                        <div className={styles.orderThumb}>
                          <Image src={firstItem.product_image} alt={firstItem.product_name} fill sizes="72px" />
                        </div>
                      )}
                      <div className={styles.orderItemText}>
                        <h3>{firstItem?.product_name ?? `Order ${order.order_number}`}</h3>
                        <p>{(order.items?.length ?? 0) > 1 ? `+ ${(order.items?.length ?? 1) - 1} more item(s)` : firstItem?.variant_summary || "Fine Jewellery"}</p>
                      </div>
                    </div>
                    <div className={styles.orderActions}>
                      <Link href={`/account/orders/${order.id}`} className={styles.secondaryBtn}>View order</Link>
                      {order.tracking_url && (
                        <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className={styles.primaryBtn}>Track order</a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyOrnament} aria-hidden="true">◇</span>
            <p className={styles.eyebrow}>Orders</p>
            <h3>Your jewellery journey begins here.</h3>
            <p>Once you place an order with OHIRAA, it will appear here with live status and delivery updates.</p>
            <Link href="/rings" className={styles.primaryBtn}>Explore Collections</Link>
          </div>
        )}
      </section>

      <section className={styles.subSection} aria-labelledby="wishlist-preview-heading">
        <div className={styles.subSectionHead}>
          <h2 id="wishlist-preview-heading">Saved Jewellery</h2>
          <Link href="/account/wishlist" className={styles.textLink}>View wishlist</Link>
        </div>
        {previewWishlist.length > 0 ? (
          <div className={productStyles.productGrid}>
            {previewWishlist.map((item) => {
              const slug = item.id.includes(":") ? item.id.slice(item.id.indexOf(":") + 1) : item.id;
              const match = findExactProductBySlug(slug);
              return (
                <StorefrontProductCard
                  key={item.id}
                  product={{ id: slug, name: item.name, price: item.price, image: item.image, href: item.href, studio: match?.studio }}
                  wishlistItemId={item.id}
                  hoverActions={
                    <>
                      <button
                        type="button"
                        className={productStyles.cardHoverAddToCart}
                        onClick={() => addItem({ id: item.id, name: item.name, price: item.price, image: item.image })}
                      >
                        Add to Cart
                      </button>
                      <a
                        className={productStyles.cardHoverWhatsApp}
                        href={`https://wa.me/?text=${encodeURIComponent(`Hi OHIRAA, I'm interested in the ${item.name} (${formatUsd(item.price)}).`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" fill="#25D366" />
                          <path d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.6.7-.7.9-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.4.1-.1.2-.3.3-.4.1-.1.1-.2.2-.3.1-.1 0-.3 0-.4-.1-.1-.5-1.2-.7-1.6-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9 0 1.1.8 2.2.9 2.3.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" fill="#fff" />
                        </svg>
                        <span>WhatsApp</span>
                      </a>
                    </>
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyOrnament} aria-hidden="true">◇</span>
            <p className={styles.eyebrow}>Wishlist</p>
            <h3>Your wishlist is waiting.</h3>
            <p>Save the pieces you love and return to them whenever you wish.</p>
            <Link href="/rings" className={styles.secondaryBtn}>Explore Collections</Link>
          </div>
        )}
      </section>

      <section className={styles.subSection} aria-labelledby="services-heading">
        <div className={styles.subSectionHead}>
          <h2 id="services-heading">Jewellery Services</h2>
        </div>
        <div className={styles.servicesGrid}>
          <Link href="/account/certificates" className={styles.serviceCard}>
            <div>
              <h3>Jewellery Certificates</h3>
              <p>Access certification documents issued for your purchased pieces.</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/account/returns" className={styles.serviceCard}>
            <div>
              <h3>Returns &amp; Exchanges</h3>
              <p>Review policy guidance and manage return or exchange requests.</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/account/jewellery-care" className={styles.serviceCard}>
            <div>
              <h3>Jewellery Care</h3>
              <p>Explore OHIRAA cleaning, storage, and maintenance guidance.</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/account/support" className={styles.serviceCard}>
            <div>
              <h3>Customer Support</h3>
              <p>Reach our concierge team for orders, enquiries and assistance.</p>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
