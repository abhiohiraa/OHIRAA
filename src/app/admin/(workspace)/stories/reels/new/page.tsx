import "@/app/admin/admin-stories.css";
import { ReelEditorForm } from "@/components/admin/stories/reel-editor-form";
import { getAdminStoriesSnapshot } from "@/lib/stories/server";

export const dynamic = "force-dynamic";

export default async function NewReelPage() {
  const snapshot = await getAdminStoriesSnapshot();
  const canWrite =
    snapshot.backendStatus.configured &&
    snapshot.backendStatus.schemaReady &&
    snapshot.backendStatus.isAdmin;

  return (
    <ReelEditorForm
      categories={snapshot.categories}
      availableProducts={snapshot.availableProducts}
      canWrite={canWrite}
    />
  );
}
