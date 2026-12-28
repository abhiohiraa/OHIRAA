import { notFound } from "next/navigation";
import { AdminModule } from "@/components/admin/admin-module";
import { findAdminItem, adminItems } from "@/lib/admin/navigation";
export function generateStaticParams() {
  return adminItems.filter(item => item.path !== "/admin").map(item => ({ module: item.path.split("/").at(-1)! }));
}
export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!findAdminItem(`/admin/${module}`) || module === "dashboard") notFound();
  return <AdminModule slug={module} />;
}

