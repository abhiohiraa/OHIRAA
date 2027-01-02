import { createSupabasePublicClient } from "@/lib/supabase/server";

export type PublishedBlog = { id: string; slug: string; title: string; status: string; document: Record<string, any>; published_at: string | null };

export async function getPublishedBlog(slug: string): Promise<PublishedBlog | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data, error } = await supabase.from("blog_posts").select("id,slug,title,status,document,published_at").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error || !data) return null;
  return data as PublishedBlog;
}

export async function getPublishedBlogs(): Promise<PublishedBlog[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase.from("blog_posts").select("id,slug,title,status,document,published_at").eq("status", "published").order("published_at", { ascending: false });
  return error ? [] : (data ?? []) as PublishedBlog[];
}

export async function getBlogRedirect(slug: string): Promise<string | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("blog_slug_redirects").select("new_slug").eq("old_slug", slug).maybeSingle();
  return data?.new_slug ?? null;
}
