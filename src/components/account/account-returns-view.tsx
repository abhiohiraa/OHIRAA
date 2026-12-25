"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { RETURN_REASONS, RETURN_REQUEST_STATUS_LABELS } from "@/lib/account/config";
import type { OrderRecord, ReturnRequestRecord } from "@/lib/account/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

function formatShortDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AccountReturnsView({
  userId,
  eligibleOrders,
  initialRequests,
  isConfigured,
}: {
  userId: string | null;
  eligibleOrders: OrderRecord[];
  initialRequests: ReturnRequestRecord[];
  isConfigured: boolean;
}) {
  const [requests, setRequests] = useState<ReturnRequestRecord[]>(initialRequests);
  const [orderId, setOrderId] = useState(eligibleOrders[0]?.id ?? "");
  const [requestType, setRequestType] = useState<"return" | "exchange">("return");
  const [reason, setReason] = useState<string>(RETURN_REASONS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isConfigured || !userId) {
      setError("Please sign in to submit a return or exchange request.");
      return;
    }
    if (!orderId) {
      setError("Please select an eligible order.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Return service is currently unavailable.");
        return;
      }
      const { data, error: insertError } = await supabase
        .from("return_requests")
        .insert({
          user_id: userId,
          order_id: orderId,
          request_type: requestType,
          reason,
          notes: notes.trim() || null,
        })
        .select("*, orders(order_number)")
        .single();

      if (insertError || !data) {
        setError("Could not submit your request. Please try again.");
        return;
      }

      const row = data as ReturnRequestRecord & { orders?: { order_number?: string } | null };
      setRequests((prev) => [{ ...row, order_number: row.orders?.order_number }, ...prev]);
      setNotes("");
      setSuccess("Your request has been submitted for review by our team.");
    } catch {
      setError("Unable to submit your request right now.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Order Assistance</p>
        <h1 className={styles.pageTitle}>Returns &amp; Exchanges</h1>
        <p className={styles.pageLead}>
          Review OHIRAA policy guidance and submit return or exchange requests for eligible orders.
        </p>
      </header>

      <div className={styles.noticeBar}>
        Returns, refunds and exchanges are processed in accordance with OHIRAA&apos;s published policies. Please review our{" "}
        <Link href="/policies#return-policy" className={styles.textLink}>Return Policy</Link>,{" "}
        <Link href="/policies#refund-and-return" className={styles.textLink}>Refund &amp; Return</Link>, and{" "}
        <Link href="/policies#terms-of-use-17" className={styles.textLink}>Terms of Use Section 17</Link>{" "}
        before submitting a request.
      </div>

      {eligibleOrders.length > 0 ? (
        <section className={styles.panel}>
          <h2>Submit a Request</h2>
          {error && <p className={styles.errorNotice} role="alert">{error}</p>}
          {success && <p className={styles.successNotice} role="status">{success}</p>}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="ret-order">Eligible Order</label>
                <select id="ret-order" value={orderId} onChange={(e) => setOrderId(e.target.value)} required>
                  {eligibleOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {order.order_number} · {formatShortDate(order.created_at)}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.field}>
                <label htmlFor="ret-type">Request Type</label>
                <select id="ret-type" value={requestType} onChange={(e) => setRequestType(e.target.value as "return" | "exchange")}>
                  <option value="return">Return</option>
                  <option value="exchange">Exchange</option>
                </select>
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="ret-reason">Reason</label>
                <select id="ret-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
                  {RETURN_REASONS.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="ret-notes">Additional Notes (Optional)</label>
                <textarea id="ret-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Share any helpful details about your piece or order." />
              </div>
            </div>
            <div className={styles.btnRow}>
              <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyOrnament} aria-hidden="true">◇</span>
          <p className={styles.eyebrow}>Eligibility</p>
          <h3>No eligible delivered orders yet.</h3>
          <p>Return and exchange requests become available once an order has been delivered, or you can contact our team directly for help with an in-progress order.</p>
          <Link href="/account/support" className={styles.secondaryBtn}>Contact Support</Link>
        </div>
      )}

      {requests.length > 0 && (
        <section className={styles.subSection}>
          <div className={styles.subSectionHead}>
            <h2>Previous Requests</h2>
          </div>
          <div className={styles.orderList}>
            {requests.map((req) => (
              <article className={styles.orderCard} key={req.id}>
                <div className={styles.orderCardHead}>
                  <div className={styles.orderMetaGroup}>
                    <div className={styles.orderMetaItem}>
                      <span>Order</span>
                      <strong>{req.order_number ?? req.order_id.slice(0, 8)}</strong>
                    </div>
                    <div className={styles.orderMetaItem}>
                      <span>Type</span>
                      <strong style={{ textTransform: "capitalize" }}>{req.request_type}</strong>
                    </div>
                    <div className={styles.orderMetaItem}>
                      <span>Submitted</span>
                      <strong>{formatShortDate(req.created_at)}</strong>
                    </div>
                  </div>
                  <span className={styles.statusBadge}>{RETURN_REQUEST_STATUS_LABELS[req.status] ?? req.status}</span>
                </div>
                <p style={{ margin: "12px 0 0", color: "#4f4547", font: "400 13px/1.6 var(--sans)" }}>
                  <strong>Reason:</strong> {req.reason}
                  {req.notes && <><br /><strong>Notes:</strong> {req.notes}</>}
                  {req.admin_note && <><br /><strong>Team Update:</strong> {req.admin_note}</>}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
