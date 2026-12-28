import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { AdminIcon } from "./admin-icon";

export function AdminPageHeader({ title, description, icon, action }: { title: string; description: string; icon?: string; action?: ReactNode }) {
  return <div className="adm-page-header">
    <div className="adm-page-title-block">
      {icon && <span className="adm-page-icon" aria-hidden="true"><AdminIcon name={icon} /></span>}
      <div><h1>{title}</h1><p>{description}</p></div>
    </div>
    {action}
  </div>;
}
export function AdminButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className="adm-button" {...props}>{children}</button>;
}
export function AdminLinkButton({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="adm-button" href={href}>{children}</Link>;
}
export function AdminStatusBadge({ children }: { children: ReactNode }) {
  return <span className="adm-badge">{children}</span>;
}
export function AdminEmptyState({ title, description, icon = "content", children }: { title: string; description: string; icon?: string; children?: ReactNode }) {
  return <div className="adm-empty"><span className="adm-empty-icon"><AdminIcon name={icon} /></span><h3>{title}</h3><p>{description}</p>{children}</div>;
}
export function AdminStatCard({ label, value, icon }: { label: string; value: string | null; icon: string }) {
  return <div className="adm-stat"><div className="adm-stat-label"><span>{label}</span><AdminIcon name={icon} /></div><strong>{value ?? "—"}</strong><small>{value === null ? "Not connected" : "Current total"}</small></div>;
}
export function AdminDataTable({ headings, children }: { headings: ReactNode[]; children: ReactNode }) {
  return <div className="adm-table-wrap"><table className="adm-table"><thead><tr>{headings.map((h, index) => <th key={index} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}
export function AdminFormField({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return <div className="adm-field"><label htmlFor={htmlFor}>{label}</label>{children}</div>;
}
export function AdminInput(props: React.InputHTMLAttributes<HTMLInputElement>) { return <input className="adm-input" {...props} />; }
export function AdminSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select className="adm-input" {...props} />; }
export function AdminTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className="adm-input" {...props} />; }
export function AdminSearch(props: React.InputHTMLAttributes<HTMLInputElement>) { return <AdminInput type="search" {...props} />; }
export function AdminFilterBar({ children }: { children: ReactNode }) { return <div className="adm-filter-bar">{children}</div>; }
export function AdminPagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  return <div className="adm-pagination"><button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button><span>Page {page} of {total}</span><button type="button" disabled={page >= total} onClick={() => onChange(page + 1)}>Next</button></div>;
}
export function AdminLoadingState() { return <p role="status">Loading workspace…</p>; }
export function AdminErrorState({ message }: { message: string }) { return <p role="alert">{message}</p>; }

