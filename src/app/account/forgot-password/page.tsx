import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/account/auth-forms";
import { AuthSplitShell } from "@/components/account/auth-split-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Forgot Password | OHIRAA",
  description: "Recover access to your OHIRAA account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthSplitShell
      eyebrow="Account Security"
      headline="We are here to help you return seamlessly."
    >
      <ForgotPasswordForm isConfigured={isSupabaseConfigured()} />
    </AuthSplitShell>
  );
}
