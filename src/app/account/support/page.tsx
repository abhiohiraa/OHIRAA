import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { AccountSupportView } from "@/components/account/account-support-view";
import { getAccountSession, getCustomerOrders } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Support | My Account | OHIRAA",
  description: "Contact the OHIRAA concierge team for order help, enquiries and care.",
};

export default async function AccountSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; topic?: string }>;
}) {
  const params = await searchParams;
  const session = await getAccountSession();
  const orders = session.user ? await getCustomerOrders(session.user.id) : [];
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="support"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountSupportView
        userId={session.user?.id ?? null}
        orders={orders}
        isConfigured={session.configured}
        initialOrderId={params.order}
        initialTopic={params.topic}
      />
    </AccountShell>
  );
}
