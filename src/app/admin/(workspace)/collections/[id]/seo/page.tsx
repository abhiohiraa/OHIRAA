import Link from "next/link";
import { CollectionSeoEditor } from "@/components/admin/collections/collection-seo-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminCollectionSeoByKey } from "@/lib/collection-seo/server";
import { getAllKnownCollectionRegistry } from "@/lib/collection-seo/utils";

export const dynamic = "force-dynamic";

export default async function CollectionSeoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decoded = decodeURIComponent(id);
  const [{ schemaReady, record, message }, allCollections] = await Promise.all([
    getAdminCollectionSeoByKey(decoded),
    Promise.resolve(getAllKnownCollectionRegistry()),
  ]);

  if (!record) {
    return (
      <>
        <AdminPageHeader
          title="Collection not found"
          description={message ?? "This collection could not be located."}
          icon="collections"
        />
        <Link className="adm-secondary-button" href="/admin/collections">
          Back to collections
        </Link>
      </>
    );
  }

  return (
    <CollectionSeoEditor
      initialRecord={record}
      allCollections={allCollections}
      schemaReady={schemaReady}
      backendMessage={message}
    />
  );
}
