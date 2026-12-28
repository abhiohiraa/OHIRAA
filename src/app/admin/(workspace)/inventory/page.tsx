import { InventoryWorkspace } from "@/components/admin/inventory/inventory-workspace";
import { inventoryReader } from "@/lib/admin/inventory/reader";
export default async function Page() {
  return <InventoryWorkspace items={await inventoryReader.list()} />;
}

