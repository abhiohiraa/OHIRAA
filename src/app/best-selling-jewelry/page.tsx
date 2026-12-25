import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { BestSellersListing } from "@/components/best-sellers-listing";
import { getCanonicalUrl } from "@/lib/subcategory-routes";

export const metadata: Metadata = {
  title: "Best Sellers | OHIRAA",
  description: "Discover the jewellery pieces our customers love most at OHIRAA.",
  alternates: { canonical: getCanonicalUrl("/best-selling-jewelry") },
};

export default function BestSellersPage() {
  return <><Header /><BestSellersListing /><Footer /></>;
}
