import { notFound } from "next/navigation";
import { ProductEditor } from "@/components/admin/products/product-editor";
import { productReader } from "@/lib/admin/services/products";

export default async function EditProductPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ duplicate?: string }>;
}) {
  const { id } = await params;
  const product = await productReader.get(id);
  if (!product) notFound();
  const duplicate = (await searchParams).duplicate === "1";
  return <ProductEditor key={product.id + (duplicate ? ":copy" : "")} product={product} duplicate={duplicate} />;
}
