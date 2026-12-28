import Link from "next/link";
import Image from "next/image";
import { AdminPageHeader, AdminStatusBadge } from "../admin-ui";
import type { CustomerView, OrderView } from "@/lib/admin/studio/business-model";

function amount(value: number, currency: string) {
  try { return new Intl.NumberFormat("en-US",{ style:"currency",currency }).format(value); }
  catch { return String(value); }
}
export function OrderDetail({ order }: { order: OrderView }) {
  return <>
    <AdminPageHeader title={`Order ${order.number}`} description={order.createdAt} icon="orders" />
    <Link className="adm-secondary-button" href="/admin/orders">Back to orders</Link>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Order summary</h2></div><div className="adm-editor-body">
      <div className="adm-row-actions"><AdminStatusBadge>{order.status}</AdminStatusBadge><AdminStatusBadge>{order.paymentStatus}</AdminStatusBadge><AdminStatusBadge>{order.fulfillmentStatus}</AdminStatusBadge></div>
      <p>Customer · {order.customerName}</p><p>Contact · {order.contact}</p><p>Billing · {order.billingAddress}</p><p>Shipping · {order.shippingAddress}</p>
      {order.lines.map((line,i) => <div className="adm-collection-product" key={i}>
        {line.image && <Image src={line.image} alt="" width={48} height={48} unoptimized />}
        <span><strong>{line.title}</strong><small>{line.sku ?? "SKU not recorded"} · {line.variant ?? "No variant recorded"}</small></span>
        <span>{line.quantity} × {amount(line.unitPrice,order.currency)}</span>
      </div>)}
      <p>Discounts · {amount(order.discounts,order.currency)}</p><p>Shipping · {amount(order.shipping,order.currency)}</p>
      <p>Tax · {amount(order.tax,order.currency)}</p><strong>Total · {amount(order.total,order.currency)}</strong>
    </div></section>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Timeline</h2></div><div className="adm-editor-body">
      {order.timeline.length ? order.timeline.map((event,i) => <p key={i}>{event.at} · {event.label}</p>) : <p>No timeline entries recorded.</p>}
    </div></section>
  </>;
}
export function CustomerDetail({ customer }: { customer: CustomerView }) {
  return <>
    <AdminPageHeader title={customer.name} description="Customer profile" icon="customers" />
    <Link className="adm-secondary-button" href="/admin/customers">Back to customers</Link>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Profile</h2></div><div className="adm-editor-body">
      <p>Email · {customer.email}</p><p>Phone · {customer.phone ?? "Not recorded"}</p><p>Status · {customer.status ?? "Not recorded"}</p>
      <p>Created · {customer.createdAt}</p><p>Tags · {customer.tags.join(", ") || "None recorded"}</p>
      {customer.addresses.map((address,i) => <p key={i}>{address}</p>)}
    </div></section>
    <section className="adm-panel adm-studio-detail"><div className="adm-panel-head"><h2>Order history</h2></div><div className="adm-editor-body">
      {customer.orders.length ? customer.orders.map(o => <Link key={o.id} href={`/admin/orders/${encodeURIComponent(o.id)}`}>{o.number} · {amount(o.total,o.currency)}</Link>) : <p>No orders recorded.</p>}
    </div></section>
  </>;
}
