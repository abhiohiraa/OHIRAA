import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountReturnsView } from "@/components/account/account-returns-view";
import { AccountShell } from "@/components/account/account-shell";
import {
  getAccountSession,
  getCustomerOrders,
  getCustomerReturnRequests,
} from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Returns & Exchanges | My Account | OHIRAA",
  description: "Review return eligibility and manage return or exchange requests.",
};

export default async function AccountReturnsPage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account/returns");
  }

  const [orders, requests] = session.user
    ? await Promise.all([
        getCustomerOrders(session.user.id),
        getCustomerReturnRequests(session.user.id),
      ])
    : [[], []];

  const eligibleOrders = orders.filter((order) => order.status === "delivered");
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="returns"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountReturnsView
        userId={session.user?.id ?? null}
        eligibleOrders={eligibleOrders}
        initialRequests={requests}
        isConfigured={session.configured}
      />
    </AccountShell>
  );
}
