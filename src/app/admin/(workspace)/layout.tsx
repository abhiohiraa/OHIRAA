import { AdminShell } from "@/components/admin/admin-shell";
import { assertAdminPageAccess } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await assertAdminPageAccess();
  return <AdminShell session={session}>{children}</AdminShell>;
}
