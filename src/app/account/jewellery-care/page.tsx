import type { Metadata } from "next";
import { AccountCareView } from "@/components/account/account-care-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jewellery Care | My Account | OHIRAA",
  description: "OHIRAA jewellery care, maintenance, lab-grown diamond and certification guidance.",
};

export default async function AccountJewelleryCarePage() {
  const session = await getAccountSession();
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="jewellery-care"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountCareView />
    </AccountShell>
  );
}
