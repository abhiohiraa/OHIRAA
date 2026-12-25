"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { ACCOUNT_CONTACT, SUPPORT_TOPICS } from "@/lib/account/config";
import type { OrderRecord } from "@/lib/account/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

export function AccountSupportView({
  userId,
  orders,
  isConfigured,
  initialOrderId = "",
  initialTopic = "order_help",
}: {
  userId: string | null;
  orders: OrderRecord[];
  isConfigured: boolean;
  initialOrderId?: string;
  initialTopic?: string;
}) {
  const [topic, setTopic] = useState(
    SUPPORT_TOPICS.some((t) => t.value === initialTopic) ? initialTopic : "order_help",
  );
  const [orderId, setOrderId] = useState(initialOrderId);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!message.trim()) {
      setError("Please enter your message.");
      return;
    }

    if (!isConfigured || !userId) {
      const topicLabel = SUPPORT_TOPICS.find((t) => t.value === topic)?.label ?? topic;
      const subject = encodeURIComponent(`OHIRAA Support: ${topicLabel}`);
      const body = encodeURIComponent(message.trim());
      window.open(`${ACCOUNT_CONTACT.emailHref}?subject=${subject}&body=${body}`, "_blank", "noopener,noreferrer");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Support service is currently unavailable.");
        return;
      }
      const { error: insertError } = await supabase.from("service_requests").insert({
        user_id: userId,
        order_id: orderId || null,
        topic,
        message: message.trim(),
      });
      if (insertError) {
        setError("We could not send your enquiry right now. Please try again.");
        return;
      }
      setMessage("");
      setSuccess("Your enquiry has been sent to our private client concierge team.");
    } catch {
      setError("Unable to submit your enquiry right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Private Client Services</p>
        <h1 className={styles.pageTitle}>Customer Support</h1>
        <p className={styles.pageLead}>
          Reach our concierge team for order help, jewellery enquiries, returns, care or documentation.
        </p>
      </header>

      <div className={styles.detailGrid}>
        <section className={styles.panel}>
          <h2>Send an Enquiry</h2>
          {error && <p className={styles.errorNotice} role="alert">{error}</p>}
          {success && <p className={styles.successNotice} role="status">{success}</p>}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="sup-topic">Topic</label>
                <select id="sup-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  {SUPPORT_TOPICS.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="sup-order">Related Order (Optional)</label>
                <select id="sup-order" value={orderId} onChange={(e) => setOrderId(e.target.value)} disabled={orders.length === 0}>
                  <option value="">{orders.length === 0 ? "No orders yet" : "Select an order"}</option>
                  {orders.map((order) => (
                    <option key={order.id} value={order.id}>{order.order_number}</option>
                  ))}
                </select>
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="sup-message">How may we assist you?</label>
                <textarea id="sup-message" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your order, piece, or question." />
              </div>
            </div>
            <div className={styles.btnRow}>
              <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                {submitting ? "Sending..." : isConfigured && userId ? "Send Message" : "Open Email Draft"}
              </button>
              <Link href="/contact" className={styles.secondaryBtn}>Book Appointment</Link>
            </div>
          </form>
        </section>

        <aside>
          <section className={styles.panel}>
            <h2>Direct Contact</h2>
            <p style={{ margin: "0 0 10px", color: "#4f4547", font: "400 13px/1.7 var(--sans)" }}>
              <a href={ACCOUNT_CONTACT.phoneHref} className={styles.textLink}>{ACCOUNT_CONTACT.phoneDisplay}</a><br />
              <a href={ACCOUNT_CONTACT.emailHref} className={styles.textLink}>{ACCOUNT_CONTACT.email}</a>
            </p>
            <p className={styles.fieldHint}>{ACCOUNT_CONTACT.address}</p>
          </section>

          <section className={styles.panel}>
            <h2>Helpful Resources</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Link href="/#faq" className={styles.textLink}>Frequently Asked Questions</Link>
              <Link href="/policies#terms-of-use-15" className={styles.textLink}>Shipping &amp; Delivery</Link>
              <Link href="/policies#terms-of-use-16" className={styles.textLink}>International Orders &amp; Customs</Link>
              <Link href="/policies#terms-of-use-17" className={styles.textLink}>Returns, Refunds &amp; Exchanges</Link>
              <Link href="/policies#terms-of-use-14" className={styles.textLink}>Order Modification &amp; Cancellation</Link>
              <Link href="/policies#terms-of-use-18" className={styles.textLink}>Product Quality &amp; Certification</Link>
              <Link href="/policies#terms-of-use-19" className={styles.textLink}>Jewellery Care &amp; Maintenance</Link>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
