import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/auth-forms";
import { AuthSplitShell } from "@/components/account/auth-split-shell";
import { getAccountSession } from "@/lib/account/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account | OHIRAA",
  description: "Create your OHIRAA account for saved jewellery, order tracking and client care.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const session = await getAccountSession();

  if (session.configured && session.user) {
    redirect("/account");
  }

  return (
    <AuthSplitShell
      eyebrow="OHIRAA ATELIER"
      headline="Begin your personal jewellery journey."
    >
      <RegisterForm isConfigured={session.configured} nextPath={params.next} />
    </AuthSplitShell>
  );
}
