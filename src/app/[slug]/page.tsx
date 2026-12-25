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
  collectionLabels,
  collectionMetadata,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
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
  "antique-old-cut-jewelry",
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
    const canonical = getCanonicalUrl(getCategoryHref(slug));
    return {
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

function renderCollectionListing(slug: CollectionSlug) {
  switch (slug) {
    case "rings":
      return <RingsListing />;
    case "necklaces":
      return <NecklacesListing />;
    case "bracelets":
      return <BraceletsListing />;
    case "earrings":
      return <EarringsListing />;
    case "for-him":
      return <ForHimListing />;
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

    const breadcrumbJsonLd = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: collectionLabels[slug], path: getCategoryHref(slug) },
    ]);

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <Header />
        {renderCollectionListing(slug)}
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
