import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountProfileView } from "@/components/account/account-profile-view";
import { AccountShell } from "@/components/account/account-shell";
import { getAccountSession } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personal Details | My Account | OHIRAA",
  description: "Update your OHIRAA profile and communication preferences.",
};

export default async function AccountProfilePage() {
  const session = await getAccountSession();

  if (session.configured && !session.user) {
    redirect("/account/login?next=/account/profile");
  }

  const customerName = [session.profile?.first_name, session.profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <AccountShell
      activeKey="profile"
      customerName={customerName || undefined}
      isAuthenticated={Boolean(session.user)}
      isConfigured={session.configured}
    >
      <AccountProfileView initialProfile={session.profile} isConfigured={session.configured} />
    </AccountShell>
  );
}
