import { notFound } from "next/navigation";
import { businessReader } from "@/lib/admin/studio/business-model";
import { CustomerDetail } from "@/components/admin/studio/business-detail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = (await businessReader.customers())?.find(c => c.id === id);
  if (!customer) notFound();
  return <CustomerDetail customer={customer} />;
}
