import type { MetadataRoute } from "next";
import { allCollectionProducts } from "@/lib/collection-catalogs";
import { journalArticles } from "@/lib/journal-articles";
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
  { path: "/journal", changeFrequency: "weekly", priority: 0.7 },
  { path: "/journal/writers/blake-lapides", changeFrequency: "monthly", priority: 0.5 },
  { path: "/about-us", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/policies", changeFrequency: "yearly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: getCanonicalUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = getAllCanonicalCategoryPaths().map((entry) => ({
    url: getCanonicalUrl(entry.path),
    changeFrequency: "weekly",
    priority: entry.subcategory ? 0.8 : 0.9,
  }));

  const productEntries: MetadataRoute.Sitemap = allCollectionProducts.map((product) => ({
    url: getCanonicalUrl(getProductHref(product.slug)),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const journalEntries: MetadataRoute.Sitemap = journalArticles.map((article) => ({
    url: getCanonicalUrl(`/journal/${article.id}`),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries, ...journalEntries];
}
