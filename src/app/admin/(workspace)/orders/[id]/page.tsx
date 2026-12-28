import { notFound } from "next/navigation";
import { businessReader } from "@/lib/admin/studio/business-model";
import { OrderDetail } from "@/components/admin/studio/business-detail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = (await businessReader.orders())?.find(o => o.id === id);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}
