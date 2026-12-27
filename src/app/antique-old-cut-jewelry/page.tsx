import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { OldCutDiscountedListing } from "@/components/old-cut-discounted-listing";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

export const metadata: Metadata = {
  title: "Exclusive Offers & Discounts | OHIRAA",
  description: "Explore specially priced OHIRAA fine jewellery with up to 30% off across rings, necklaces, bracelets, earrings, and pieces for him.",
  alternates: { canonical: getCanonicalUrl("/antique-old-cut-jewelry") },
};

export default function AntiqueOldCutJewelryPage() {
  return <><Header /><OldCutDiscountedListing /><Footer /></>;
}
