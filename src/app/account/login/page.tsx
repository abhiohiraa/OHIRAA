import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/auth-forms";
import { AuthSplitShell } from "@/components/account/auth-split-shell";
import { getAccountSession } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In | OHIRAA",
  description: "Sign in to your OHIRAA private client account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const session = await getAccountSession();

  if (session.configured && session.user) {
    redirect("/account");
  }

  return (
    <AuthSplitShell>
      <LoginForm
        isConfigured={session.configured}
        nextPath={params.next}
        initialError={params.error}
      />
    </AuthSplitShell>
  );
}
