"use client";
import Link from "next/link";
import { useState } from "react";
import { AdminDataTable, AdminEmptyState, AdminFormField, AdminInput, AdminPageHeader, AdminPagination, AdminSelect, AdminStatCard } from "../admin-ui";
import { filterBusinessRecords, type CustomerView, type OrderView } from "@/lib/admin/studio/business-model";

export function BusinessRecords({ kind, orders, customers }: { kind: "orders" | "customers"; orders: OrderView[] | null; customers: CustomerView[] | null }) {
  const [search,setSearch] = useState("");
  const [status,setStatus] = useState("all");
  const [start,setStart] = useState("");
  const [end,setEnd] = useState("");
  const [sort,setSort] = useState("newest");
  const [page,setPage] = useState(1);
  const title = kind === "orders" ? "Orders" : "Customers";
  const source = kind === "orders" ? orders : customers;
  const rows = filterBusinessRecords<OrderView | CustomerView>(source ?? [],
    row => "number" in row ? row.number + " " + row.customerName + " " + row.contact : row.name + " " + row.email + " " + (row.phone ?? ""),
    row => row.status, search,status,start,end,sort === "newest");
  const statuses = [...new Set((source ?? []).map(row => row.status).filter((s): s is string => Boolean(s)))];
  const pages = Math.max(1,Math.ceil(rows.length/10));
  const current = Math.min(page,pages);
  function reset() { setSearch(""); setStatus("all"); setStart(""); setEnd(""); setSort("newest"); setPage(1); }
  return <>
    <AdminPageHeader title={title} description={`Review ${kind} from the store data source.`} icon={kind} />
    {source === null && <p className="adm-product-notice">No {kind} data source is connected. No business records are shown.</p>}
    <section className="adm-panel">
      <div className="adm-editor-body"><div className="adm-field-grid">
        <AdminFormField label="Search" htmlFor="records-search"><AdminInput id="records-search" type="search" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></AdminFormField>
        <AdminFormField label="Status" htmlFor="records-status"><AdminSelect id="records-status" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="all">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</AdminSelect></AdminFormField>
        <AdminFormField label="From" htmlFor="records-from"><AdminInput id="records-from" type="date" value={start} onChange={e => { setStart(e.target.value); setPage(1); }} /></AdminFormField>
        <AdminFormField label="To" htmlFor="records-to"><AdminInput id="records-to" type="date" value={end} onChange={e => { setEnd(e.target.value); setPage(1); }} /></AdminFormField>
        <AdminFormField label="Sort" htmlFor="records-sort"><AdminSelect id="records-sort" value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></AdminSelect></AdminFormField>
      </div><button className="adm-secondary-button" onClick={reset}>Clear filters</button>
        {start && end && end < start && <p role="alert">End date must follow the start date.</p>}
      </div>
      <AdminDataTable headings={kind === "orders" ? ["Order","Date","Customer","Total","Payment","Fulfillment","Status"] : ["Customer","Email","Phone","Orders","Created"]}>
        {rows.slice((current-1)*10,current*10).map(row => "number" in row ? <tr key={row.id}>
          <td><Link href={`/admin/orders/${encodeURIComponent(row.id)}`}>{row.number}</Link></td><td>{row.createdAt}</td><td>{row.customerName}</td><td>{row.total} {row.currency}</td>
          <td>{row.paymentStatus}</td><td>{row.fulfillmentStatus}</td><td>{row.status}</td>
        </tr> : <tr key={row.id}><td><Link href={`/admin/customers/${encodeURIComponent(row.id)}`}>{row.name}</Link></td><td>{row.email}</td><td>{row.phone ?? "—"}</td><td>{row.orders.length}</td><td>{row.createdAt}</td></tr>)}
      </AdminDataTable>
      {!rows.length && <AdminEmptyState title={source === null ? `${title} unavailable` : "No matching records"} description={source === null ? `Connect the ${kind} source to display records and details.` : "Adjust the filters to see more records."} icon={kind} />}
      <div className="adm-product-footer"><span>{rows.length} records</span><AdminPagination page={current} total={pages} onChange={setPage} /></div>
    </section>
  </>;
}

export function AnalyticsWorkspace({ reports = false }: { reports?: boolean }) {
  const [range,setRange] = useState("30");
  const [from,setFrom] = useState("");
  const [to,setTo] = useState("");
  const metrics = ["Total sales","Net sales","Orders","Average order value","Refunds","Customer growth"];
  return <>
    <AdminPageHeader title={reports ? "Reports" : "Analytics"} description="Review store performance from recorded transactions." icon="analytics" />
    <p className="adm-product-notice">Reporting is disconnected. Metrics require recorded orders, refunds and inventory.</p>
    <section className="adm-panel"><div className="adm-editor-body">
      <AdminFormField label="Date range" htmlFor="analytics-range"><AdminSelect id="analytics-range" value={range} onChange={e => setRange(e.target.value)}>
        <option value="today">Today</option><option value="yesterday">Yesterday</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="month">Current month</option><option value="custom">Custom range</option>
      </AdminSelect></AdminFormField>
      {range === "custom" && <div className="adm-field-grid"><AdminFormField label="From" htmlFor="analytics-from"><AdminInput id="analytics-from" type="date" value={from} onChange={e => setFrom(e.target.value)} /></AdminFormField>
        <AdminFormField label="To" htmlFor="analytics-to"><AdminInput id="analytics-to" type="date" value={to} onChange={e => setTo(e.target.value)} /></AdminFormField></div>}
      {from && to && range === "custom" && to < from && <p role="alert">End date must follow the start date.</p>}
    </div></section>
    <div className="adm-stats adm-studio-detail">{metrics.map(label => <AdminStatCard key={label} label={label} value={null} icon="analytics" />)}</div>
    <section className="adm-panel"><div className="adm-panel-head"><h2>Performance reports</h2></div>
      <AdminEmptyState title="No reporting source" description="Product, category, collection and sales reports require recorded business activity." icon="analytics" />
    </section>
  </>;
}
