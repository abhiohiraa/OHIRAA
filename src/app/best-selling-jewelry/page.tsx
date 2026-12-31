import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { BestSellersListing } from "@/components/best-sellers-listing";
import {
  buildCollectionPageJsonLd,
  getPublicCollectionSeo,
  mergeCollectionMetadata,
} from "@/lib/collection-seo/server";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

const ROUTE_PATH = "/best-selling-jewelry";

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: "Best Sellers | OHIRAA",
    description: "Discover the jewellery pieces our customers love most at OHIRAA.",
    alternates: { canonical: getCanonicalUrl(ROUTE_PATH) },
  };
  const seo = await getPublicCollectionSeo(ROUTE_PATH);
  return mergeCollectionMetadata(base, seo, ROUTE_PATH);
}

export default async function BestSellersPage() {
  const seo = await getPublicCollectionSeo(ROUTE_PATH);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: seo?.seoTitle || "Best Sellers",
    path: ROUTE_PATH,
    description: seo?.metaDescription || seo?.shortDescription || "Discover the jewellery pieces our customers love most at OHIRAA.",
  });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Header />
      <BestSellersListing seo={seo} />
      <Footer />
    </>
  );
}
