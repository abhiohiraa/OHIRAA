import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/account/auth-forms";
import { AuthSplitShell } from "@/components/account/auth-split-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Reset Password | OHIRAA",
  description: "Set a new password for your OHIRAA account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthSplitShell
      eyebrow="Account Security"
      headline="Choose a new password for your private client space."
    >
      <ResetPasswordForm isConfigured={isSupabaseConfigured()} />
    </AuthSplitShell>
  );
}
