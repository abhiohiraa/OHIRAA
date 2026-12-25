import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountCertificatesView } from "@/components/account/account-certificates-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession, getCustomerCertificates } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jewellery Certificates | My Account | OHIRAA",
  description: "Access official jewellery grading reports and certificates issued for your orders.",
};

export default async function AccountCertificatesPage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account/certificates");
  }

  const certificates = session.user ? await getCustomerCertificates(session.user.id) : [];
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="certificates"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountCertificatesView certificates={certificates} />
    </AccountShell>
  );
}
