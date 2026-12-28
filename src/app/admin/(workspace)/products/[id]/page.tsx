import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/products/product-editor";
import {
  getAdminProduct,
  getTaxonomySnapshot,
} from "@/lib/admin/services/supabase-products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ duplicate?: string }>;
}) {
  const { id } = await params;
  const [{ product, status }, taxonomy] = await Promise.all([
    getAdminProduct(id),
    getTaxonomySnapshot(),
  ]);
  if (!product) notFound();
  const duplicate = (await searchParams).duplicate === "1";
  return (
    <ProductEditor
      key={product.id + (duplicate ? ":copy" : "")}
      product={product}
      duplicate={duplicate}
      backendStatus={status}
      taxonomy={taxonomy}
    />
  );
}
