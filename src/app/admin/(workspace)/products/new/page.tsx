import { ProductEditor } from "@/components/admin/products/product-editor";
import {
  getAdminBackendStatus,
  getTaxonomySnapshot,
} from "@/lib/admin/services/supabase-products";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [backendStatus, taxonomy] = await Promise.all([
    getAdminBackendStatus(),
    getTaxonomySnapshot(),
  ]);
  return <ProductEditor backendStatus={backendStatus} taxonomy={taxonomy} />;
}
