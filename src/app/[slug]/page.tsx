import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { BraceletsListing } from "@/components/bracelets-listing";
import { EarringsListing } from "@/components/earrings-listing";
import { ForHimListing } from "@/components/for-him-listing";
import { NecklacesListing } from "@/components/necklaces-listing";
import { RingsListing } from "@/components/rings-listing";
import {
  collectionCatalogs,
  collectionLabels,
  collectionMetadata,
  type CollectionProduct,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
import { getPublishedCollectionProducts } from "@/lib/storefront-products";
import {
  buildCollectionPageJsonLd,
  getPublicCollectionSeo,
  mergeCollectionMetadata,
} from "@/lib/collection-seo/server";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import {
  buildBreadcrumbJsonLd,
  buildQueryString,
  getCanonicalUrl,
  getCategoryHref,
  getSubcategoryHref,
  isCollectionSlug,
  resolveSubcategorySlug,
} from "@/lib/subcategory-routes";

const legacyPlaceholderSlugs = new Set([
  "customized-stud-earrings",
  "jewellery-display",
]);

function firstParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (isCollectionSlug(slug)) {
    const meta = collectionMetadata[slug];
    const path = getCategoryHref(slug);
    const canonical = getCanonicalUrl(path);
    const baseMeta: Metadata = {
      title: meta.title,
      description: meta.description,
      alternates: { canonical },
      openGraph: {
        title: meta.title,
        description: meta.description,
        url: canonical,
        type: "website",
      },
    };
    const seo = await getPublicCollectionSeo(path);
    return mergeCollectionMetadata(baseMeta, seo, path);
  }
  if (legacyPlaceholderSlugs.has(slug)) {
    const title = slug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    return {
      title: `${title} | OHIRAA`,
      description: "Explore fine gold and diamond jewellery from OHIRAA.",
    };
  }
  return { title: "Page not found | OHIRAA" };
}

function renderCollectionListing(
  slug: CollectionSlug,
  seo: PublicCollectionSeoPayload | null,
  liveProducts: CollectionProduct[],
) {
  switch (slug) {
    case "rings":
      return <RingsListing seo={seo} liveProducts={liveProducts} />;
    case "necklaces":
      return <NecklacesListing seo={seo} liveProducts={liveProducts} />;
    case "bracelets":
      return <BraceletsListing seo={seo} liveProducts={liveProducts} />;
    case "earrings":
      return <EarringsListing seo={seo} liveProducts={liveProducts} />;
    case "for-him":
      return <ForHimListing seo={seo} liveProducts={liveProducts} />;
  }
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  if (isCollectionSlug(slug)) {
    const rawCategory = firstParam(query.category);
    if (rawCategory !== undefined) {
      const remainingQuery = buildQueryString(query, ["category"]);
      const trimmed = rawCategory.trim().toLowerCase();
      if (!trimmed || trimmed === "all") {
        permanentRedirect(`${getCategoryHref(slug)}${remainingQuery}`);
      }
      const resolvedSubcategory = resolveSubcategorySlug(slug, rawCategory);
      if (resolvedSubcategory) {
        permanentRedirect(`${getSubcategoryHref(slug, resolvedSubcategory)}${remainingQuery}`);
      }
      notFound();
    }

    const path = getCategoryHref(slug);
    const [seo, liveProducts] = await Promise.all([
      getPublicCollectionSeo(path),
      getPublishedCollectionProducts(slug),
    ]);
    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: collectionLabels[slug], path },
    ]);
    const collectionJsonLd = buildCollectionPageJsonLd({
      name: seo?.seoTitle || collectionLabels[slug],
      path,
      description: seo?.metaDescription || seo?.shortDescription || collectionMetadata[slug].description,
      itemCount: collectionCatalogs[slug].length + liveProducts.length,
    });

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
        />
        <Header />
        {renderCollectionListing(slug, seo, liveProducts)}
        <Footer />
      </>
    );
  }

  if (legacyPlaceholderSlugs.has(slug)) {
    const title = slug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    return (
      <main className="placeholder-page">
        <Link href="/" className="footer-logo" aria-label="OHIRAA home">
          <Image src="/assets/logo-icons/logo%20.PNG" alt="OHIRAA swan logo" width={2000} height={2000} />
        </Link>
        <p className="eyebrow">COLLECTION</p>
        <h1>{title}</h1>
        <p>This collection is being curated. Explore our featured pieces in the meantime.</p>
        <Link className="text-link" href="/">Return to homepage →</Link>
      </main>
    );
  }

  notFound();
}
