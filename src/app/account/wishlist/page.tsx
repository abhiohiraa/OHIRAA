import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { AccountWishlistView } from "@/components/account/account-wishlist-view";
import { getAccountSession } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wishlist | My Account | OHIRAA",
  description: "View and manage your saved OHIRAA jewellery pieces.",
};

export default async function AccountWishlistPage() {
  const session = await getAccountSession();
  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="wishlist"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountWishlistView />
    </AccountShell>
  );
}
