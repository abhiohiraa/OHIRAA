import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountOverviewView } from "@/components/account/account-overview-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession, getCustomerAddresses, getCustomerOrders } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account | OHIRAA",
  description: "Manage your OHIRAA orders, saved jewellery, addresses, certificates and care services.",
};

export default async function AccountOverviewPage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account");
  }

  const [orders, addresses] = session.user
    ? await Promise.all([
        getCustomerOrders(session.user.id),
        getCustomerAddresses(session.user.id),
      ])
    : [[], []];

  const customerName = [session.profile?.first_name, session.profile?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  return (
    <AccountShell
      activeKey="overview"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountOverviewView
        firstName={session.profile?.first_name || undefined}
        isAuthenticated={Boolean(session.user)}
        orders={orders}
        addressCount={addresses.length}
      />
    </AccountShell>
  );
}
