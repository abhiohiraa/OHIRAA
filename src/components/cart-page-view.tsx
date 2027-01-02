"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart-context";
import { formatUsd } from "@/lib/currency";
import styles from "@/components/commerce-pages.module.css";

export function CartPageView() {
  const { items, updateQuantity, removeItem, syncValidatedItems } = useCart();

  useEffect(() => {
    const live = items.filter((i) => i.productSlug || i.variantId);
    if (!live.length) return;
    let cancelled = false;
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: live.map((i) => ({
          id: i.id,
          productSlug: i.productSlug,
          variantId: i.variantId,
          sku: i.sku,
          quantity: i.quantity,
        })),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.items)) {
          syncValidatedItems(data.items);
        }
      })
      .catch(() => {
        // leave current cart untouched on transient network error
      });
    return () => {
      cancelled = true;
    };
    // Re-validate when cart item IDs or quantities change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => `${i.id}:${i.quantity}`).join("|")]);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const hasUnavailable = items.some((item) => item.unavailable);
  return <main className={styles.page}><div className={styles.wrap}><nav className={`${styles.crumb} site-breadcrumb`} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><span>Shopping bag</span></nav><header className={styles.intro}><p className={styles.eyebrow}>YOUR OHIRAA SELECTION</p><h1 className={styles.title}>Shopping bag</h1><p className={styles.description}>{count ? `${count} thoughtfully chosen piece${count === 1 ? "" : "s"}` : "Your next treasured piece begins here."}</p></header>{items.length ? <div className={styles.layout}><section className={styles.cartRows} aria-label="Items in your shopping bag">{items.map((item) => <article className={styles.cartRow} key={item.id}><div className={styles.productImage}><Image src={item.image} alt={item.name} fill sizes="120px" style={item.filter ? { filter: item.filter } : undefined} /></div><div><h2 className={styles.itemName}>{item.name}</h2>{item.variant && <p className={styles.itemMeta}>{item.variant}</p>}{item.sku && <p className={styles.itemMeta}>SKU: {item.sku}</p>}<p className={styles.itemMeta}>{formatUsd(item.price)} each</p>{item.unavailable && <p role="alert" style={{ color: "#8c1f35", fontSize: 12, fontWeight: 500, margin: "4px 0" }}>{item.unavailableReason || "Currently unavailable."}</p>}<div className={styles.qty} aria-label={`Quantity for ${item.name}`}><button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, -1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, 1)}>+</button></div><button className={styles.remove} type="button" onClick={() => removeItem(item.id)}>Remove</button></div><strong>{formatUsd(item.price * item.quantity)}</strong></article>)}</section><aside className={`${styles.panel} ${styles.summary}`}><h2>Order summary</h2><div className={styles.summaryRow}><span>Subtotal</span><strong>{formatUsd(subtotal)}</strong></div>{hasUnavailable && <p role="alert" style={{ color: "#8c1f35", fontSize: 12, margin: "8px 0 0" }}>Please remove or adjust unavailable items before checkout.</p>}<p className={styles.quiet}>Delivery and any applicable taxes are calculated at checkout.</p><Link href="/checkout" className={styles.button} aria-disabled={hasUnavailable} style={hasUnavailable ? { pointerEvents: "none", opacity: 0.55 } : undefined}>Continue to checkout</Link><p className={styles.quiet}>Need a hand? <Link href="/contact">Contact our team</Link>.</p></aside></div> : <section className={styles.empty}><p className={styles.eyebrow}>A MOMENT TO DISCOVER</p><h2>Your bag is waiting</h2><p className={styles.description}>Take a look through our collections and find something that feels like yours.</p><div className={styles.links} style={{ justifyContent: "center" }}><Link href="/rings" className={styles.button}>Explore collections</Link></div></section>}</div></main>;
}
