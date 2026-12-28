import { AdminShell } from "@/components/admin/admin-shell";
export default function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <AdminShell>{children}</AdminShell>;
}

