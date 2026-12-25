import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountAddressesView } from "@/components/account/account-addresses-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession, getCustomerAddresses } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Address Book | My Account | OHIRAA",
  description: "Manage your saved shipping and billing addresses.",
};

export default async function AccountAddressesPage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account/addresses");
  }

  const addresses = session.user ? await getCustomerAddresses(session.user.id) : [];
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="addresses"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountAddressesView
        userId={session.user?.id ?? null}
        initialAddresses={addresses}
        isConfigured={session.configured}
      />
    </AccountShell>
  );
}
