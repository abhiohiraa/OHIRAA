import Link from "next/link";
import { dashboardService } from "@/lib/admin/services/dashboard";
import { AdminIcon } from "./admin-icon";
import { AdminEmptyState, AdminLinkButton, AdminPageHeader, AdminStatCard, AdminStatusBadge } from "./admin-ui";

export async function AdminDashboard() {
  const snapshot = await dashboardService.getSnapshot();
  const icons: Record<string, string> = { sales: "analytics", orders: "orders", products: "products", customers: "customers", lowStock: "inventory" };
  const date = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" }).format(new Date());
  const actions = [
    ["Add product", "/admin/products/new", "plus"],
    ["Manage products", "/admin/products", "products"],
    ["Manage collections", "/admin/collections", "collections"],
    ["Manage website content", "/admin/content", "content"],
  ];
  return <>
    <AdminPageHeader
      title="Dashboard"
      description="Welcome to the OHIRAA admin workspace."
      icon="dashboard"
      action={<AdminLinkButton href="/admin/products/new">Add product</AdminLinkButton>}
    />
    <div className="adm-welcome"><div><span className="adm-eyebrow">Workspace overview</span><p>Store at a glance</p></div><span className="adm-date">{date} · UTC</span></div>
    <div className="adm-stats">{snapshot.metrics.map(metric => <AdminStatCard key={metric.key} label={metric.label} value={metric.value} icon={icons[metric.key]} />)}</div>
    <div className="adm-dashboard-grid">
      <section className="adm-panel"><div className="adm-panel-head"><h2>Sales overview</h2><AdminStatusBadge>Not connected</AdminStatusBadge></div>
        <AdminEmptyState title="Sales data unavailable" description="Sales reporting will appear when an order data source is connected." icon="analytics" />
      </section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Quick actions</h2></div>
        <div className="adm-actions">{actions.map(([label, href, icon]) => <Link href={href} key={href}><AdminIcon name={icon} /><span>{label}</span><AdminIcon name="chevron" /></Link>)}</div>
      </section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Recent orders</h2><Link href="/admin/orders">View orders</Link></div>
        <AdminEmptyState title="No order source connected" description="Recent orders will appear here after integration." icon="orders" />
      </section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Product overview</h2><Link href="/admin/products">View products</Link></div>
        <AdminEmptyState title="Catalog not connected" description="Product summaries will appear when the catalog is integrated." icon="products" />
      </section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Inventory alerts</h2><Link href="/admin/inventory">View inventory</Link></div><AdminEmptyState title="Stock data unavailable" description="Low-stock alerts need inventory balances." icon="inventory" /></section>
      <section className="adm-panel"><div className="adm-panel-head"><h2>Recent activity</h2></div><AdminEmptyState title="Activity not connected" description="Workspace events will appear after integration." icon="content" /></section>
    </div>
  </>;
}

