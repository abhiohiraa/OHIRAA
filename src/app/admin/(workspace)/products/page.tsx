import { ProductList } from "@/components/admin/products/product-list";
import { productReader } from "@/lib/admin/services/products";

export default async function ProductsPage() {
  return <ProductList products={await productReader.list()} />;
}
