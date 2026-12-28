import { getPublicStoriesPayload } from "@/lib/stories/server";
import { StoriesReelsSection } from "./stories-reels-section";

export async function StoriesReelsServer() {
  const payload = await getPublicStoriesPayload();
  if (!payload) return null;
  return <StoriesReelsSection data={payload} />;
}
