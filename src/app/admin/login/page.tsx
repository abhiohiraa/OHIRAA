import Link from "next/link";
import { AdminFormField, AdminInput } from "@/components/admin/admin-ui";
import { AdminBrand } from "@/components/admin/admin-brand";
export default function AdminLoginPage() {
  return <main className="adm-login">
    <div className="adm-login-card">
      <AdminBrand />
      <h1>Staff login</h1>
      <p>Access to the OHIRAA management workspace.</p>
      <div className="adm-login-notice" role="status">Login is not connected. Staff access requires a separately reviewed integration.</div>
      <div className="adm-login-fields">
        <AdminFormField label="Email" htmlFor="admin-email"><AdminInput id="admin-email" type="email" disabled placeholder="Staff email" /></AdminFormField>
        <AdminFormField label="Password" htmlFor="admin-password"><AdminInput id="admin-password" type="password" disabled placeholder="Password" /></AdminFormField>
        <button className="adm-button" disabled>Login unavailable</button>
      </div>
      <Link className="adm-text-link" href="/admin">View disconnected workspace</Link>
    </div>
  </main>;
}

