import { findExactProductBySlug } from "@/lib/collection-catalogs";
import { siteMetadata } from "@/lib/site-metadata";
import { productPageMetadata } from "@/lib/product-page-metadata";
import { journalArticles } from "@/lib/journal-articles";
import { lookbookCopy } from "@/lib/lookbook-collections";
import { allPolicies } from "@/lib/policies";
import { heroSlides } from "@/lib/home-hero-slides";
import { collectionLabels, collectionMetadata } from "@/lib/collection-catalogs";
import { COLLECTION_SLUGS, subcategoryCatalogCategories } from "@/lib/subcategory-routes";
import type { AdminProduct } from "../services/products";

import type { StudioRecord } from "./model";
export function studioRecords(products: AdminProduct[]): StudioRecord[] {
  const base = { body: "", image: "", seoTitle: "", metaDescription: "", summary: "" };
  return [
    { ...base, id: "home-page", kind: "pages", title: "Home", path: "/", seoTitle: siteMetadata.title, metaDescription: siteMetadata.description },
    ...heroSlides.map((s,i): StudioRecord => ({ ...base, id: `hero-${i}`, kind: "homepage", title: s.label, image: s.src, path: "/" })),
    ...Object.values(lookbookCopy).map((c): StudioRecord => ({ ...base, id: c.slug, kind: "lookbook", title: c.title,
      summary: c.tagline, body: c.stanzas.map(stanza => stanza.join("\n")).join("\n\n"), path: c.href, seoTitle: `${c.title} | Look Book | OHIRAA`, metaDescription: `${c.tagline} ${c.heroExcerpt}` })),
    ...journalArticles.map((a): StudioRecord => ({ ...base, id: a.id, kind: "blog", title: a.title, summary: a.summary,
      body: a.intro.join("\n\n"), image: a.heroImage, path: `/journal/${a.id}`, seoTitle: `${a.title} | The OHIRAA Journal`, metaDescription: a.deck })),
    ...allPolicies.map((p): StudioRecord => ({ ...base, id: p.id, kind: "policies", title: p.title,
      summary: p.sourceStatus, path: `/policies#${p.slug}`, seoTitle: p.seoTitle, metaDescription: p.seoDescription })),
    { ...base, id: "about-us", kind: "pages", title: "About Us", path: "/about-us", image: "/assets/categories/rings-poster.png",
      seoTitle: "About OHIRAA | Where Heritage Finds Its Horizon.", metaDescription: "With over 19 years of diamond industry experience, our foundation lies in understanding every stage of a diamond’s journey." },
    ...COLLECTION_SLUGS.flatMap((slug): StudioRecord[] => [
      { ...base, id: slug, kind: "category", title: collectionLabels[slug], path: `/${slug}`,
        image: `/assets/categories/${slug}-poster.png`, seoTitle: collectionMetadata[slug].title, metaDescription: collectionMetadata[slug].description },
      ...Object.entries(subcategoryCatalogCategories[slug]).map(([key,title]): StudioRecord => ({
        ...base, id: `${slug}/${key}`, kind: "subcategory", title, path: `/${slug}/${key}`,
        seoTitle: `${title} | ${collectionLabels[slug]} | OHIRAA`,
        metaDescription: `Explore OHIRAA ${title.toLowerCase()} in our ${collectionLabels[slug].toLowerCase()} collection — crafted in fine gold and conflict-free diamonds.`,
      })),
    ]),
    ...products.map((p): StudioRecord => {
      const product = findExactProductBySlug(p.slug);
      const metadata = product ? productPageMetadata(product) : undefined;
      return { ...base, id: p.id, kind: "product", title: p.title, path: `/products/${p.slug}`,
        image: p.media[0]?.path ?? "", seoTitle: p.seoTitle || metadata?.title || "", metaDescription: p.metaDescription || metadata?.description || "" };
    }),
  ];
}
