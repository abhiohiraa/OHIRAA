"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { OrderView } from "@/lib/admin/studio/business-model";
import { AdminEmptyState, AdminInput, AdminSelect } from "../admin-ui";
import { AdminModal } from "../admin-dialog";

function money(value: number, currency = "INR") {
  try { return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency }).format(value); }
  catch { return `${currency} ${value.toFixed(2)}`; }
}

export function OrdersWorkspace({ orders }: { orders: OrderView[] | null }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [visible, setVisible] = useState(["Order", "Date", "Customer", "Channel", "Total", "Payment status", "Fulfillment status", "Items", "Delivery status", "Delivery method", "Tags"]);
  const rows = (orders ?? []).filter(order => `${order.number} ${order.customerName} ${order.contact}`.toLowerCase().includes(query.toLowerCase()) && (status === "all" || order.status.toLowerCase() === status));
  const headers = ["Order", "Date", "Customer", "Channel", "Total", "Payment status", "Fulfillment status", "Items", "Delivery status", "Delivery method", "Tags"];
  const today = new Date().toLocaleDateString();
  function exportOrders() {
    const csv = [headers.join(","), ...rows.map(order => [order.number, order.createdAt, order.customerName, "Online Store", `${order.total} ${order.currency}`, order.paymentStatus, order.fulfillmentStatus, order.lines.reduce((sum, line) => sum + line.quantity, 0), order.status, "Standard", ""].map(value => `"${String(value).replaceAll('"', '""')}"`).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "ohiraa-orders.csv"; anchor.click(); URL.revokeObjectURL(url);
  }
  return <div className="adm-orders-shopify">
    <header className="adm-shopify-pagebar"><div><span className="adm-shopify-page-icon">▣</span><strong>Orders</strong></div><div className="adm-shopify-actions"><button type="button" onClick={exportOrders}>Export</button><button type="button" className="adm-shopify-more" aria-label="More order actions" onClick={() => setColumnsOpen(true)}>•••</button><Link href="/admin/orders/drafts/new" className="adm-shopify-primary">＋ Order</Link></div></header>
    <section className="adm-orders-summary" aria-label="Order summary">
      <label className="adm-orders-period"><span>◷</span><select aria-label="Order date range" defaultValue="Today"><option>Today</option><option>Last 7 days</option><option>Last 30 days</option></select><small>{today}</small></label>
      {[
        ["Orders", String(rows.length)],
        ["Items ordered", String(rows.reduce((sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.quantity, 0), 0))],
        ["Sales reversals", money(0)],
        ["Orders fulfilled", String(rows.filter(order => /fulfilled|delivered/i.test(order.fulfillmentStatus)).length)],
        ["Orders delivered", String(rows.filter(order => /delivered/i.test(order.status)).length)],
        ["Order to fulfillment time", "—"],
      ].map(([label, value]) => <div className="adm-orders-metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </section>
    <div className="adm-orders-filterbar"><AdminSelect aria-label="Filter orders by status" value={status} onChange={event => setStatus(event.target.value)}><option value="all">All</option><option value="open">Open</option><option value="fulfilled">Fulfilled</option><option value="cancelled">Cancelled</option></AdminSelect><span className="adm-orders-search-icon" aria-hidden="true">⌕</span><AdminInput type="search" aria-label="Search and filter orders" placeholder="Search and filter" value={query} onChange={event => setQuery(event.target.value)} /><button type="button" aria-label="Choose order columns" onClick={() => setColumnsOpen(true)}>▥</button></div>
    <div className="adm-orders-table-wrap"><table className="adm-orders-table"><thead><tr><th><input type="checkbox" aria-label="Select all orders" /></th>{headers.filter(header => visible.includes(header)).map(header => <th key={header}>{header}</th>)}</tr></thead><tbody>
      {rows.map(order => <tr key={order.id}><td><input type="checkbox" aria-label={`Select order ${order.number}`} /></td>{visible.includes("Order") && <td><Link href={`/admin/orders/${encodeURIComponent(order.id)}`}>#{order.number}</Link></td>}{visible.includes("Date") && <td>{order.createdAt}</td>}{visible.includes("Customer") && <td>{order.customerName}</td>}{visible.includes("Channel") && <td>Online Store</td>}{visible.includes("Total") && <td>{money(order.total, order.currency)}</td>}{visible.includes("Payment status") && <td><span className="adm-orders-status">{order.paymentStatus}</span></td>}{visible.includes("Fulfillment status") && <td><span className="adm-orders-status">{order.fulfillmentStatus}</span></td>}{visible.includes("Items") && <td>{order.lines.reduce((sum, line) => sum + line.quantity, 0)} item{order.lines.reduce((sum, line) => sum + line.quantity, 0) === 1 ? "" : "s"}</td>}{visible.includes("Delivery status") && <td><span className="adm-orders-status">{order.status}</span></td>}{visible.includes("Delivery method") && <td>Standard</td>}{visible.includes("Tags") && <td>{order.status === "draft" ? "Draft" : ""}</td>}</tr>)}
    </tbody></table>
    {!rows.length && <div className="adm-orders-empty"><AdminEmptyState title={orders === null ? "Order data isn’t connected" : "No orders found"} description={orders === null ? "Orders will appear here when an order data source is connected." : "Try another filter or create a draft order."} icon="orders" /></div>}
    </div>
    <AdminModal open={columnsOpen} onClose={() => setColumnsOpen(false)} title="Order table columns">
      <div className="adm-orders-columns">{headers.map(header => <label key={header}><input type="checkbox" checked={visible.includes(header)} onChange={() => setVisible(old => old.includes(header) ? old.filter(value => value !== header) : [...old, header])} />{header}</label>)}</div>
    </AdminModal>
  </div>;
}

export function DraftOrdersWorkspace() {
  return <div className="adm-orders-shopify adm-drafts-list">
    <header className="adm-shopify-pagebar"><div><Link className="adm-shopify-back" href="/admin/orders" aria-label="Back to orders">‹</Link><strong>Drafts</strong></div><div className="adm-shopify-actions"><Link href="/admin/orders/drafts/new" className="adm-shopify-primary">＋ Create order</Link></div></header>
    <div className="adm-drafts-tabs"><Link href="/admin/orders">All orders</Link><span aria-current="page">Drafts</span></div>
    <section className="adm-drafts-empty"><div className="adm-drafts-empty-icon">▱</div><h1>No draft orders yet</h1><p>Create an order for a customer and save it as a draft while you finalize the details.</p><Link href="/admin/orders/drafts/new" className="adm-shopify-primary">Create order</Link></section>
  </div>;
}

type DraftLine = { id: string; title: string; image: string; quantity: number; price: number };
export function DraftOrderEditor({ products }: { products: AdminProduct[] }) {
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [productPickerOpen, setProductPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [customer, setCustomer] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [tags, setTags] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [discount, setDiscount] = useState("");
  const [shipping, setShipping] = useState("");
  const [showDiscount, setShowDiscount] = useState(false);
  const [showShipping, setShowShipping] = useState(false);
  const [message, setMessage] = useState("");
  const shownProducts = useMemo(() => products.filter(product => `${product.title} ${product.sku}`.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0) + (Number(shipping) || 0));
  function addProduct(product: AdminProduct) {
    setLines(old => {
      const existing = old.find(line => line.id === product.id);
      if (existing) return old.map(line => line.id === product.id ? { ...line, quantity: line.quantity + 1 } : line);
      return [...old, { id: product.id, title: product.title, image: product.media[0]?.path ?? "", quantity: 1, price: Number(product.price) || 0 }];
    });
  }
  function addCustomItem() {
    if (!customTitle.trim() || !Number.isFinite(Number(customPrice)) || Number(customPrice) < 0) return;
    setLines(old => [...old, { id: `custom-${crypto.randomUUID()}`, title: customTitle.trim(), image: "", quantity: 1, price: Number(customPrice) }]);
    setCustomTitle(""); setCustomPrice(""); setCustomOpen(false);
  }
  return <div className="adm-draft-order-page">
    <header className="adm-shopify-pagebar"><div><Link className="adm-shopify-back" href="/admin/orders/drafts" aria-label="Back to drafts">‹</Link><span className="adm-shopify-back-icon">⌂</span><strong>Drafts</strong></div><span className="adm-draft-order-badge">Draft</span></header>
    <div className="adm-draft-order-grid">
      <main className="adm-draft-order-main"><h1>Create order</h1>
        <section className="adm-draft-order-section"><h2>Products</h2><div className="adm-draft-product-box">
          {lines.length ? <div className="adm-draft-lines">{lines.map(line => <article className="adm-draft-line" key={line.id}>{line.image ? <Image src={line.image} alt="" width={42} height={42} unoptimized /> : <span className="adm-draft-line-placeholder">OH</span>}<strong>{line.title}</strong><input aria-label={`Quantity for ${line.title}`} type="number" min="1" value={line.quantity} onChange={event => setLines(old => old.map(item => item.id === line.id ? { ...item, quantity: Math.max(1, Number(event.target.value) || 1) } : item))} /><span>{money(line.price * line.quantity, currency)}</span><button type="button" aria-label={`Remove ${line.title}`} onClick={() => setLines(old => old.filter(item => item.id !== line.id))}>×</button></article>)}</div> : <span className="adm-draft-products-prompt">Add products or custom items to this order</span>}
          <div className="adm-draft-add-actions"><button type="button" onClick={() => setProductPickerOpen(true)}>＋ Product</button><button type="button" onClick={() => setCustomOpen(value => !value)}>＋ Custom item</button></div>
          {customOpen && <div className="adm-draft-custom-item"><AdminInput aria-label="Custom item name" placeholder="Item name" value={customTitle} onChange={event => setCustomTitle(event.target.value)} /><AdminInput aria-label="Custom item price" type="number" min="0" step="0.01" placeholder="Price" value={customPrice} onChange={event => setCustomPrice(event.target.value)} /><button type="button" className="adm-shopify-primary" onClick={addCustomItem}>Add item</button></div>}
        </div></section>
        <section className="adm-draft-order-section"><h2>Payment</h2><div className="adm-draft-payment-card"><div><span>Subtotal</span><strong>{money(subtotal, currency)}</strong></div>{showDiscount && <label><span>Discount</span><AdminInput aria-label="Order discount" type="number" min="0" step="0.01" value={discount} onChange={event => setDiscount(event.target.value)} /></label>}<button type="button" onClick={() => setShowDiscount(value => !value)}>{showDiscount ? "Remove discount" : "Add discount"}<span>{money(Number(discount) || 0, currency)}</span></button>{showShipping && <label><span>Shipping or delivery</span><AdminInput aria-label="Shipping or delivery cost" type="number" min="0" step="0.01" value={shipping} onChange={event => setShipping(event.target.value)} /></label>}<button type="button" onClick={() => setShowShipping(value => !value)}>{showShipping ? "Remove shipping" : "Add shipping or delivery"}<span>{money(Number(shipping) || 0, currency)}</span></button><div><span>Estimated tax ⓘ</span><small>Not calculated</small></div><div className="adm-draft-total"><strong>Total</strong><strong>{money(total, currency)}</strong></div><p>Add a product to calculate total and view payment options</p></div></section>
        <div className="adm-draft-save-row"><span role="status">{message}</span><button type="button" className="adm-shopify-primary" onClick={() => setMessage("Draft order details are ready. Order storage is not connected yet.")}>Save draft</button></div>
      </main>
      <aside className="adm-draft-order-aside">
        <section className="adm-draft-side-section"><h2>Contact details</h2><AdminInput aria-label="Search or create a customer" placeholder="Search or create a customer" value={customer} onChange={event => setCustomer(event.target.value)} /></section>
        <section className="adm-draft-side-section"><button type="button" className="adm-draft-side-heading" onClick={() => setNoteOpen(value => !value)}>Notes <span>{noteOpen ? "−" : "+"}</span></button>{noteOpen && <AdminInput aria-label="Order notes" placeholder="Add a note" value={note} onChange={event => setNote(event.target.value)} />}</section>
        <section className="adm-draft-side-section"><h2>Markets <span aria-hidden="true">♧</span></h2><span className="adm-draft-market">◎ &nbsp;India</span><label>Currency<AdminSelect aria-label="Currency" value={currency} onChange={event => setCurrency(event.target.value)}><option value="INR">Indian Rupee (INR ₹)</option><option value="USD">US Dollar (USD $)</option></AdminSelect></label></section>
        <section className="adm-draft-side-section"><h2>Tags <span aria-hidden="true">✎</span></h2><AdminInput aria-label="Order tags" value={tags} onChange={event => setTags(event.target.value)} /></section>
      </aside>
    </div>
    <AdminModal open={productPickerOpen} onClose={() => setProductPickerOpen(false)} title="Add products to order" drawer>
      <div className="adm-editor-body"><AdminInput type="search" aria-label="Search products" placeholder="Search products" value={query} onChange={event => setQuery(event.target.value)} /><div className="adm-draft-product-picker-list">{shownProducts.map(product => <button type="button" key={product.id} onClick={() => addProduct(product)}>{product.media[0]?.path ? <Image src={product.media[0].path} alt="" width={44} height={44} unoptimized /> : <span className="adm-draft-line-placeholder">OH</span>}<span><strong>{product.title}</strong><small>{product.sku || "No SKU"} · {money(Number(product.price) || 0, currency)}</small></span><b>＋</b></button>)}{!shownProducts.length && <p>No matching products.</p>}</div><div className="adm-row-actions"><button type="button" className="adm-button" onClick={() => setProductPickerOpen(false)}>Done · {lines.length} items</button></div></div>
    </AdminModal>
  </div>;
}
