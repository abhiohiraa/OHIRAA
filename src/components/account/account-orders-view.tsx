"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ORDER_STATUS_LABELS, ORDER_STATUS_OPTIONS } from "@/lib/account/config";
import type { OrderRecord } from "@/lib/account/types";
import { formatUsd } from "@/lib/currency";
import styles from "./account.module.css";

const PAGE_SIZE = 8;

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AccountOrdersView({ orders }: { orders: OrderRecord[] }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Order History</p>
        <h1 className={styles.pageTitle}>My Orders</h1>
        <p className={styles.pageLead}>Review past purchases, order status updates, and available tracking details.</p>
      </header>

      {orders.length > 0 && (
        <div className={styles.filterTabs} role="group" aria-label="Filter orders by status">
          {ORDER_STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.filterTab} ${statusFilter === option.value ? styles.filterTabActive : ""}`}
              onClick={() => {
                setStatusFilter(option.value);
                setPage(1);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {pageItems.length > 0 ? (
        <div className={styles.orderList}>
          {pageItems.map((order) => {
            const firstItem = order.items?.[0];
            const itemCount = order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
            return (
              <article className={styles.orderCard} key={order.id}>
                <div className={styles.orderCardHead}>
                  <div className={styles.orderMetaGroup}>
                    <div className={styles.orderMetaItem}>
                      <span>Order Number</span>
                      <strong>{order.order_number}</strong>
                    </div>
                    <div className={styles.orderMetaItem}>
                      <span>Order Date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>
                    <div className={styles.orderMetaItem}>
                      <span>Quantity</span>
                      <strong>{itemCount || 1}</strong>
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
                      <p>
                        {order.shipping_address?.city
                          ? `Delivering to ${order.shipping_address.city}${order.shipping_address.country ? `, ${order.shipping_address.country}` : ""}`
                          : firstItem?.variant_summary || "Delivery details available inside order."}
                      </p>
                    </div>
                  </div>
                  <div className={styles.orderActions}>
                    <Link href={`/account/orders/${order.id}`} className={styles.secondaryBtn}>View order details</Link>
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
          <p className={styles.eyebrow}>No Orders Found</p>
          <h3>{orders.length === 0 ? "Your jewellery journey begins here." : "No orders match this status."}</h3>
          <p>
            {orders.length === 0
              ? "When you place an order with OHIRAA, your complete order history and tracking updates will appear here."
              : "Try selecting another status filter to view all orders."}
          </p>
          {orders.length === 0 ? (
            <Link href="/rings" className={styles.primaryBtn}>Explore Collections</Link>
          ) : (
            <button type="button" className={styles.secondaryBtn} onClick={() => setStatusFilter("all")}>Show all orders</button>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Order pagination">
          <button type="button" className={styles.secondaryBtn} disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span>Page {currentPage} of {totalPages}</span>
          <button type="button" className={styles.secondaryBtn} disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}
