import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { EternalSolisProduct } from "@/components/eternal-solis-product";
import {
  findExactProductBySlug,
  getProductBreadcrumbItems,
} from "@/lib/collection-catalogs";
import {
  buildBreadcrumbJsonLd,
  getCanonicalUrl,
  getProductHref,
  legacyProductSlugRedirects,
} from "@/lib/subcategory-routes";

const CANONICAL_SLUG = "eternal-solis-ring";
const CANONICAL_URL = getCanonicalUrl(getProductHref(CANONICAL_SLUG));

export const metadata: Metadata = {
  title: "Eternal Solis Ring | OHIRAA",
  description: "A radiant diamond ring in a warm gold setting, crafted to mark a moment that lasts.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    title: "Eternal Solis Ring | OHIRAA",
    description: "A radiant diamond ring in a warm gold setting, crafted to mark a moment that lasts.",
    url: CANONICAL_URL,
    type: "website",
  },
};

export default async function EternalSolisRingPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string | string[] }>;
}) {
  const { item } = await searchParams;
  const rawItem = Array.isArray(item) ? item[0] : item;

  if (rawItem !== undefined) {
    const trimmed = rawItem.trim();
    if (!trimmed || trimmed === CANONICAL_SLUG) {
      permanentRedirect(getProductHref(CANONICAL_SLUG));
    }
    const redirected = legacyProductSlugRedirects[trimmed];
    if (redirected) {
      permanentRedirect(getProductHref(redirected));
    }
    const matched = findExactProductBySlug(trimmed);
    if (matched) {
      permanentRedirect(getProductHref(matched.slug));
    }
    notFound();
  }

  const product = findExactProductBySlug(CANONICAL_SLUG);
  if (!product) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(getProductBreadcrumbItems(product));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      <EternalSolisProduct selectedSlug={CANONICAL_SLUG} />
      <Footer />
    </>
  );
}
