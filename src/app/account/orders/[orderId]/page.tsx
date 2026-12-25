import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountOrderDetailView } from "@/components/account/account-order-detail-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession, getCustomerOrderById, getInvoiceSignedUrl } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Details | OHIRAA",
  description: "View order summary, timeline, tracking and payment details.",
};

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect(`/account/login?next=${encodeURIComponent(`/account/orders/${orderId}`)}`);
  }

  if (!session.user) {
    notFound();
  }

  const order = await getCustomerOrderById(session.user.id, orderId);
  if (!order) {
    notFound();
  }

  const invoiceUrl = await getInvoiceSignedUrl(order.invoice_path);
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="orders"
      customerName={customerName || undefined}
      isAuthenticated={true}
      isConfigured={session.configured}
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "My Account", href: "/account" },
        { label: "My Orders", href: "/account/orders" },
        { label: order.order_number },
      ]}
    >
      <AccountOrderDetailView order={order} invoiceUrl={invoiceUrl} />
    </AccountShell>
  );
}
