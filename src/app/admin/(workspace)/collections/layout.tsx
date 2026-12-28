import type { ReactNode } from "react";
import { CollectionWorkspace } from "@/components/admin/collections/workspace";
import { productReader } from "@/lib/admin/services/products";
import { existingCollections } from "@/lib/admin/collections/model";

export default async function Layout({ children }: { children: ReactNode }) {
  const products = await productReader.list();
  return <CollectionWorkspace initial={existingCollections(products)} products={products}>{children}</CollectionWorkspace>;
}
