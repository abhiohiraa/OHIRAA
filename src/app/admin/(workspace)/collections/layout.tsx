import type { ReactNode } from "react";
import { CollectionWorkspace } from "@/components/admin/collections/workspace";
import { productReader } from "@/lib/admin/services/products";
import { existingCollections } from "@/lib/admin/collections/model";
import { listAdminCollectionSeoRecords } from "@/lib/collection-seo/server";

export default async function Layout({ children }: { children: ReactNode }) {
  const [products, seoResult] = await Promise.all([
    productReader.list(),
    listAdminCollectionSeoRecords(),
  ]);
  return (
    <CollectionWorkspace
      initial={existingCollections(products)}
      products={products}
      seoRecords={seoResult.records}
      seoSchemaReady={seoResult.schemaReady}
      seoMessage={seoResult.message}
    >
      {children}
    </CollectionWorkspace>
  );
}
