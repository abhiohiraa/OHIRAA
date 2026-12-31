import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { OldCutDiscountedListing } from "@/components/old-cut-discounted-listing";
import {
  buildCollectionPageJsonLd,
  getPublicCollectionSeo,
  mergeCollectionMetadata,
} from "@/lib/collection-seo/server";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

const ROUTE_PATH = "/antique-old-cut-jewelry";

export async function generateMetadata(): Promise<Metadata> {
  const base: Metadata = {
    title: "Exclusive Offers & Discounts | OHIRAA",
    description:
      "Explore specially priced OHIRAA fine jewellery with up to 30% off across rings, necklaces, bracelets, earrings, and pieces for him.",
    alternates: { canonical: getCanonicalUrl(ROUTE_PATH) },
  };
  const seo = await getPublicCollectionSeo(ROUTE_PATH);
  return mergeCollectionMetadata(base, seo, ROUTE_PATH);
}

export default async function AntiqueOldCutJewelryPage() {
  const seo = await getPublicCollectionSeo(ROUTE_PATH);
  const collectionJsonLd = buildCollectionPageJsonLd({
    name: seo?.seoTitle || "Special Offers",
    path: ROUTE_PATH,
    description:
      seo?.metaDescription ||
      seo?.shortDescription ||
      "Explore specially priced OHIRAA fine jewellery with exclusive savings.",
  });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Header />
      <OldCutDiscountedListing seo={seo} />
      <Footer />
    </>
  );
}
