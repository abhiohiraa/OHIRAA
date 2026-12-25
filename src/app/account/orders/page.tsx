import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountOrdersView } from "@/components/account/account-orders-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession, getCustomerOrders } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders | OHIRAA",
  description: "View and track your OHIRAA jewellery orders.",
};

export default async function AccountOrdersPage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account/orders");
  }

  const orders = session.user ? await getCustomerOrders(session.user.id) : [];
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="orders"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountOrdersView orders={orders} />
    </AccountShell>
  );
}
