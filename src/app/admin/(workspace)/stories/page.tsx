import "@/app/admin/admin-stories.css";
import { StoriesAdminWorkspace } from "@/components/admin/stories/stories-admin-workspace";
import { getAdminStoriesSnapshot } from "@/lib/stories/server";

export const dynamic = "force-dynamic";

export default async function AdminStoriesPage() {
  const snapshot = await getAdminStoriesSnapshot();
  return <StoriesAdminWorkspace snapshot={snapshot} />;
}
