import { DraftOrderEditor } from "@/components/admin/studio/orders-workspace";
import { productReader } from "@/lib/admin/services/products";

export default async function NewDraftOrderPage() {
  return <DraftOrderEditor products={await productReader.list()} />;
}
