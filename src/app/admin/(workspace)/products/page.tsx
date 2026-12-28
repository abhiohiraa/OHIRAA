import { ProductList } from "@/components/admin/products/product-list";
import { listAdminProducts } from "@/lib/admin/services/supabase-products";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const { products, status } = await listAdminProducts();
  return <ProductList products={products} backendStatus={status} />;
}
