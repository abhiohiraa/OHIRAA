import Image from "next/image";
import Link from "next/link";
import { ORDER_STATUS_LABELS } from "@/lib/account/config";
import type { AddressSnapshot, OrderRecord } from "@/lib/account/types";
import { formatMoney, formatOrderDate } from "@/lib/account/server";
import styles from "./account.module.css";

function AddressLines({ address }: { address: AddressSnapshot | null }) {
  if (!address) return <p className={styles.fieldHint}>Not provided.</p>;
  return (
    <p style={{ margin: 0, color: "#4f4547", font: "400 13px/1.65 var(--sans)" }}>
      {address.full_name && <><strong style={{ color: "var(--wine-dark)" }}>{address.full_name}</strong><br /></>}
      {address.address_line_1 && <>{address.address_line_1}<br /></>}
      {address.address_line_2 && <>{address.address_line_2}<br /></>}
      {[address.city, address.state, address.postal_code].filter(Boolean).join(", ")}
      {address.country && <><br />{address.country}</>}
      {address.phone && <><br />{address.phone}</>}
    </p>
  );
}

export function AccountOrderDetailView({
  order,
  invoiceUrl,
}: {
  order: OrderRecord;
  invoiceUrl?: string | null;
}) {
  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Order Details</p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <h1 className={styles.pageTitle} style={{ margin: 0 }}>Order {order.order_number}</h1>
          <span className={styles.statusBadge}>{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
        </div>
        <p className={styles.pageLead} style={{ marginTop: 10 }}>
          Placed on {formatOrderDate(order.created_at)}
        </p>
      </header>

      <div className={styles.detailGrid}>
        <div>
          <section className={styles.panel}>
            <h2>Items in this order</h2>
            <div className={styles.orderList}>
              {(order.items ?? []).map((item) => (
                <div className={styles.orderItemPreview} key={item.id} style={{ paddingBottom: 14, borderBottom: "1px solid #f0e8e1" }}>
                  <div className={styles.orderThumb}>
                    <Image src={item.product_image} alt={item.product_name} fill sizes="72px" />
                  </div>
                  <div className={styles.orderItemText} style={{ flex: 1 }}>
                    <h3>{item.product_name}</h3>
                    <p>
                      {item.variant_summary ? `${item.variant_summary} · ` : ""}
                      Qty {item.quantity} × {formatMoney(item.unit_price, order.currency)}
                    </p>
                  </div>
                  <strong style={{ color: "var(--wine-dark)", font: "500 14px var(--sans)" }}>
                    {formatMoney(item.line_total, order.currency)}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.panel}>
            <h2>Order Timeline</h2>
            {order.events && order.events.length > 0 ? (
              <ul className={styles.timeline}>
                {order.events.map((event) => (
                  <li key={event.id}>
                    <strong>{ORDER_STATUS_LABELS[event.status] ?? event.status}</strong>
                    <small>{formatOrderDate(event.occurred_at)}{event.note ? ` · ${event.note}` : ""}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.fieldHint}>Current status: {ORDER_STATUS_LABELS[order.status] ?? order.status}. Additional timeline events will appear as your order progresses.</p>
            )}
          </section>

          <section className={styles.panel}>
            <h2>Shipping &amp; Billing</h2>
            <div className={styles.formGrid}>
              <div>
                <p className={styles.eyebrow}>Shipping Address</p>
                <AddressLines address={order.shipping_address} />
              </div>
              <div>
                <p className={styles.eyebrow}>Billing Address</p>
                <AddressLines address={order.billing_address ?? order.shipping_address} />
              </div>
            </div>
          </section>
        </div>

        <aside>
          <section className={styles.panel}>
            <h2>Payment Summary</h2>
            <div className={styles.summaryRow}><span>Subtotal</span><span>{formatMoney(order.subtotal_amount, order.currency)}</span></div>
            <div className={styles.summaryRow}><span>Discounts</span><span>−{formatMoney(order.discount_amount, order.currency)}</span></div>
            <div className={styles.summaryRow}><span>Shipping</span><span>{formatMoney(order.shipping_amount, order.currency)}</span></div>
            <div className={styles.summaryRow}><span>Taxes</span><span>{formatMoney(order.tax_amount, order.currency)}</span></div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}><span>Total</span><span>{formatMoney(order.total_amount, order.currency)}</span></div>
            {order.payment_method_label && (
              <p className={styles.fieldHint} style={{ marginTop: 12 }}>
                Payment method: {order.payment_method_label} · Status: {order.payment_status}
              </p>
            )}
          </section>

          <section className={styles.panel}>
            <h2>Tracking &amp; Documents</h2>
            {order.tracking_number ? (
              <p style={{ margin: "0 0 12px", color: "#4f4547", font: "400 13px/1.6 var(--sans)" }}>
                {order.tracking_carrier && <>Carrier: {order.tracking_carrier}<br /></>}
                Tracking #: <strong>{order.tracking_number}</strong>
              </p>
            ) : (
              <p className={styles.fieldHint}>Tracking details will appear once dispatched.</p>
            )}
            <div className={styles.btnRow}>
              {order.tracking_url && (
                <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className={styles.primaryBtn} style={{ width: "100%" }}>
                  Track Shipment
                </a>
              )}
              {invoiceUrl && (
                <a href={invoiceUrl} target="_blank" rel="noopener noreferrer" className={styles.secondaryBtn} style={{ width: "100%" }}>
                  Download Invoice
                </a>
              )}
              <Link href="/account/returns" className={styles.secondaryBtn} style={{ width: "100%" }}>
                Return / Exchange Policy
              </Link>
              <Link href={`/account/support?order=${encodeURIComponent(order.id)}`} className={styles.textLink} style={{ marginTop: 6 }}>
                Contact Support About This Order
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
