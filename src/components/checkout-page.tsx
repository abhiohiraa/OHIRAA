"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart-context";
import { formatUsd } from "@/lib/currency";
import { POLICY_SUMMARIES } from "@/lib/policies";
import styles from "./checkout-page.module.css";

const paymentOptions = [
  { id: "card", title: "Credit or debit card", detail: "Visa, Mastercard, American Express" },
  { id: "paypal", title: "PayPal", detail: "Pay with your PayPal account" },
  { id: "delivery", title: "Pay on delivery", detail: "Available in selected locations" },
];

export default function CheckoutPage() {
  const { items, totalCount, syncValidatedItems } = useCart();
  const [payment, setPayment] = useState("card");
  const [reviewReady, setReviewReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [verifying, setVerifying] = useState(false);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);
  const hasUnavailable = items.some((item) => item.unavailable);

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
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map((i) => `${i.id}:${i.quantity}`).join("|")]);

  useEffect(() => {
    if (reviewReady) document.getElementById("checkout-review")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [reviewReady]);

  async function handleReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const live = items.filter((i) => i.productSlug || i.variantId);
    if (live.length > 0) {
      setVerifying(true);
      try {
        const res = await fetch("/api/cart/validate", {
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
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.items)) {
            syncValidatedItems(data.items);
            const blocked = data.items.find((u: { available: boolean }) => !u.available);
            if (blocked) {
              setReviewReady(true);
              setNotice("One or more items in your bag are out of stock or unavailable. Please return to your bag to update them before placing an order.");
              return;
            }
          }
        }
      } finally {
        setVerifying(false);
      }
    }
    const form = new FormData(event.currentTarget);
    const sessionKey = window.localStorage.getItem("ohiraa_checkout_session_v1");
    if (sessionKey) {
      const name = `${String(form.get("given-name") ?? "").trim()} ${String(form.get("family-name") ?? "").trim()}`.trim();
      try {
        await fetch("/api/checkout/session", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({
          sessionKey, lifecycle:"checkout", items:items.filter(i => i.productSlug || i.variantId), name,
          email:String(form.get("email") ?? ""), phone:String(form.get("phone") ?? ""), country:String(form.get("country") ?? ""), consent:form.get("updates") === "on",
        }) });
      } catch { /* Checkout review remains available when tracking is temporarily offline. */ }
    }
    setReviewReady(true);
    setNotice("Your details and live variant pricing are verified and ready to review. Payment and order placement are not connected yet, so nothing has been submitted.");
  }

  if (!items.length) {
    return (
      <main className={styles.page}>
        <header className={styles.header}><Link href="/" className={styles.wordmark} aria-label="OHIRAA home"><Image src="/assets/logo-icons/logo%20.PNG" alt="OHIRAA swan logo" width={2000} height={2000} /></Link><span className={styles.secure}><span aria-hidden="true">◇</span> Secure checkout</span></header>
        <section className={styles.empty}>
          <span className={styles.emptyMark} aria-hidden="true">O</span>
          <p className={styles.kicker}>YOUR BAG IS WAITING</p>
          <h1>Your cart is empty</h1>
          <p>Find a piece to make your own, and it will be here when you return.</p>
          <Link className={styles.primaryButton} href="/rings">Explore the collection</Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark} aria-label="OHIRAA home"><Image src="/assets/logo-icons/logo%20.PNG" alt="OHIRAA swan logo" width={2000} height={2000} /></Link>
        <ol className={styles.steps} aria-label="Checkout progress">
          <li className={styles.stepDone}><span>1</span> Bag</li><li className={styles.stepActive}><span>2</span> Details</li><li><span>3</span> Review</li>
        </ol>
        <span className={styles.secure}><span aria-hidden="true">◇</span> Secure checkout</span>
      </header>

      <div className={styles.layout}>
        <section className={styles.formColumn}>
          <Link href="/" className={styles.backLink}><span aria-hidden="true">←</span> Continue shopping</Link>
          <div className={styles.titleBlock}><p className={styles.kicker}>A FEW DETAILS</p><h1>Make it yours.</h1><p>Where should we send your OHIRAA piece?</p></div>

          <form className={styles.form} onSubmit={handleReview}>
            <section className={styles.formSection} aria-labelledby="contact-heading">
              <div className={styles.sectionHeading}><span className={styles.sectionNumber}>01</span><div><h2 id="contact-heading">Contact</h2><p>For order and delivery updates</p></div></div>
              <div className={styles.fieldGrid}>
                <label className={styles.field}><span>Email address</span><input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
                <label className={styles.field}><span>Phone number</span><input type="tel" name="phone" autoComplete="tel" placeholder="+91 98725 68691" required /></label>
              </div>
            </section>

            <section className={styles.formSection} aria-labelledby="delivery-heading">
              <div className={styles.sectionHeading}><span className={styles.sectionNumber}>02</span><div><h2 id="delivery-heading">Delivery address</h2><p>Delivery details and charges confirmed prior to order</p></div></div>
              <div className={styles.fieldGrid}>
                <label className={styles.field}><span>First name</span><input name="given-name" autoComplete="given-name" placeholder="First name" required /></label>
                <label className={styles.field}><span>Last name</span><input name="family-name" autoComplete="family-name" placeholder="Last name" required /></label>
                <label className={`${styles.field} ${styles.fullField}`}><span>Address</span><input name="address-line1" autoComplete="address-line1" placeholder="Street and house number" required /></label>
                <label className={`${styles.field} ${styles.fullField}`}><span>Apartment, suite, etc. <em>Optional</em></span><input name="address-line2" autoComplete="address-line2" placeholder="Flat, suite or unit" /></label>
                <label className={styles.field}><span>Town or city</span><input name="address-level2" autoComplete="address-level2" placeholder="City" required /></label>
                <label className={styles.field}><span>Postcode</span><input name="postal-code" autoComplete="postal-code" placeholder="Postcode" required /></label>
                <label className={`${styles.field} ${styles.fullField}`}><span>Country or region</span><select name="country" autoComplete="country-name" defaultValue="India"><option>India</option><option>United States</option><option>United Kingdom</option><option>Other</option></select></label>
              </div>
              <label className={styles.checkRow}><input type="checkbox" name="updates" /><span>Send me occasional notes from OHIRAA</span></label>
            </section>

            <section className={styles.formSection} aria-labelledby="payment-heading">
              <div className={styles.sectionHeading}><span className={styles.sectionNumber}>03</span><div><h2 id="payment-heading">Payment preference</h2><p>Payment details are collected in a secure payment step</p></div></div>
              <div className={styles.paymentList}>
                {paymentOptions.map((option) => (
                  <label className={`${styles.paymentOption} ${payment === option.id ? styles.paymentSelected : ""}`} key={option.id}>
                    <input type="radio" name="payment" value={option.id} checked={payment === option.id} onChange={() => setPayment(option.id)} />
                    <span className={styles.radioMark} aria-hidden="true" />
                    <span className={styles.paymentCopy}><strong>{option.title}</strong><small>{option.detail}</small></span>
                  </label>
                ))}
              </div>
            </section>

            <div className={styles.submitArea}>
              <button className={styles.primaryButton} type="submit" disabled={verifying || hasUnavailable}>
                {verifying ? "Verifying stock…" : hasUnavailable ? "Update unavailable items" : <>Review your details <span aria-hidden="true">→</span></>}
              </button>
              <p><span aria-hidden="true">◇</span> Your personal details are kept private and protected.</p>
            </div>
            {reviewReady && <section id="checkout-review" className={styles.reviewNotice} aria-live="polite"><span className={styles.reviewIcon} aria-hidden="true">✓</span><div><h2>Details ready to review</h2><p>{notice}</p></div></section>}
          </form>
          <footer className={styles.footerLinks}><Link href={POLICY_SUMMARIES.shipping.href}>Shipping policy</Link><Link href={POLICY_SUMMARIES.returns.href}>Return policy</Link><Link href="/policies#privacy-policy">Privacy</Link><a href="mailto:support@ohira.com">Need help?</a></footer>
        </section>

        <aside className={styles.summary} aria-label="Order summary">
          <div className={styles.summaryHeading}><h2>Order summary</h2><span>{totalCount} {totalCount === 1 ? "item" : "items"}</span></div>
          <div className={styles.productList}>
            {items.map((item) => (
              <article className={styles.product} key={item.id}>
                <div className={styles.productImage}><Image src={item.image} alt={item.name} fill sizes="(max-width: 760px) 72px, 88px" style={{ objectFit: "contain", ...(item.filter ? { filter: item.filter } : {}) }} /></div>
                <div className={styles.productInfo}><h3>{item.name}</h3>{item.variant && <p>{item.variant}</p>}<span>Qty {item.quantity}</span></div>
                <strong className={styles.productPrice}>{formatUsd(item.price * item.quantity)}</strong>
              </article>
            ))}
          </div>
          <div className={styles.deliveryNote}><span className={styles.deliveryIcon} aria-hidden="true">✳</span><p><strong>{POLICY_SUMMARIES.shipping.title}</strong><br />Delivery timeline and charges are communicated prior to order confirmation.</p></div>
          <div className={styles.discount}><label htmlFor="discount-code">Gift card or discount code</label><div><input id="discount-code" type="text" placeholder="Enter code" /><button type="button" onClick={() => { setReviewReady(false); setNotice("Discount codes will be available when checkout is connected."); }}>Apply</button></div>{notice && !reviewReady && <p className={styles.discountNotice} role="status">{notice}</p>}</div>
          <dl className={styles.totals}><div><dt>Subtotal</dt><dd>{formatUsd(subtotal)}</dd></div><div><dt>Delivery</dt><dd className={styles.included}>Confirmed with order</dd></div><div className={styles.total}><dt>Total <span>USD</span></dt><dd>{formatUsd(subtotal)}</dd></div></dl>
          <p className={styles.summaryFootnote}>Taxes included where applicable. Final delivery details will be confirmed with your order.</p>
        </aside>
      </div>
    </main>
  );
}
