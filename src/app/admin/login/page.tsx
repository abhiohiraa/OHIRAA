import Link from "next/link";
import { AdminBrand } from "@/components/admin/admin-brand";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { isAdminSubdomainRequest } from "@/lib/admin/auth";
import { toAdminHref } from "@/lib/admin/domain";
import { getSafeNextPath } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const isSubdomain = await isAdminSubdomainRequest();
  const params = await searchParams;
  const dashboardHref = toAdminHref("/admin", isSubdomain);
  const nextPath = getSafeNextPath(params.next, dashboardHref);
  const errorMessage =
    params.error === "forbidden"
      ? "This account does not have authorized staff permissions for the OHIRAA admin panel."
      : "";

  return (
    <main className="adm-login">
      <div className="adm-login-card">
        <AdminBrand isSubdomain={isSubdomain} />
        <h1>Staff login</h1>
        <p>Sign in with an authorized OHIRAA staff account to manage products, inventory, and publishing.</p>
        {errorMessage && <div className="adm-error-banner" role="alert">{errorMessage}</div>}
        <AdminLoginForm nextPath={nextPath} />
        <Link className="adm-text-link" href={dashboardHref}>Back to dashboard</Link>
      </div>
    </main>
  );
}
