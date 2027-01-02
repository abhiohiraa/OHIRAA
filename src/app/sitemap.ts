import type { MetadataRoute } from "next";
import { allCollectionProducts } from "@/lib/collection-catalogs";
import { blogArticles } from "@/lib/blog-articles";
import { getAllPublishedCollectionSeo } from "@/lib/collection-seo/server";
import { getPublishedBlogs } from "@/lib/admin/blog/public";
import {
  getAllCanonicalCategoryPaths,
  getCanonicalUrl,
  getProductHref,
} from "@/lib/subcategory-routes";

const staticRoutes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/lookbook", changeFrequency: "monthly", priority: 0.8 },
  { path: "/lookbook/bloom", changeFrequency: "monthly", priority: 0.7 },
  { path: "/lookbook/amore", changeFrequency: "monthly", priority: 0.7 },
  { path: "/lookbook/grace", changeFrequency: "monthly", priority: 0.7 },
  { path: "/lookbook/bloom/collection", changeFrequency: "weekly", priority: 0.8 },
  { path: "/lookbook/amore/collection", changeFrequency: "weekly", priority: 0.8 },
  { path: "/lookbook/grace/collection", changeFrequency: "weekly", priority: 0.8 },
  { path: "/best-selling-jewelry", changeFrequency: "weekly", priority: 0.8 },
  { path: "/antique-old-cut-jewelry", changeFrequency: "weekly", priority: 0.8 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/blog/writers/blake-lapides", changeFrequency: "monthly", priority: 0.5 },
  { path: "/about-us", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/policies", changeFrequency: "yearly", priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [publishedSeo, cmsPosts] = await Promise.all([getAllPublishedCollectionSeo(),getPublishedBlogs()]);
  const isIndexable = (path: string) => publishedSeo[path]?.robotsIndex !== false;

  const staticEntries: MetadataRoute.Sitemap = staticRoutes
    .filter((route) => isIndexable(route.path))
    .map((route) => ({
      url: getCanonicalUrl(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      ...(publishedSeo[route.path]?.updatedAt ? { lastModified: publishedSeo[route.path].updatedAt! } : {}),
    }));

  const categoryEntries: MetadataRoute.Sitemap = getAllCanonicalCategoryPaths()
    .filter((entry) => isIndexable(entry.path))
    .map((entry) => ({
      url: getCanonicalUrl(entry.path),
      changeFrequency: "weekly",
      priority: entry.subcategory ? 0.8 : 0.9,
      ...(publishedSeo[entry.path]?.updatedAt ? { lastModified: publishedSeo[entry.path].updatedAt! } : {}),
    }));

  const productEntries: MetadataRoute.Sitemap = allCollectionProducts.map((product) => ({
    url: getCanonicalUrl(getProductHref(product.slug)),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = blogArticles.map((article) => ({
    url: getCanonicalUrl(`/blog/${article.id}`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));
  const cmsBlogEntries: MetadataRoute.Sitemap = cmsPosts.map(post => ({ url:getCanonicalUrl(`/blog/${post.slug}`),changeFrequency:"monthly",priority:0.6,lastModified:post.published_at ?? undefined }));

  return [...staticEntries, ...categoryEntries, ...productEntries, ...blogEntries, ...cmsBlogEntries];
}
