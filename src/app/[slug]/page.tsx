import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Header, Footer } from "@/components/chrome";
import { BraceletsListing } from "@/components/bracelets-listing";
import { EarringsListing } from "@/components/earrings-listing";
import { ForHimListing } from "@/components/for-him-listing";
import { NecklacesListing } from "@/components/necklaces-listing";
import { RingsListing } from "@/components/rings-listing";
import { collectionMetadata, type CollectionSlug } from "@/lib/collection-catalogs";

const validCollections = new Set<CollectionSlug>(["rings", "necklaces", "bracelets", "earrings", "for-him"]);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (validCollections.has(slug as CollectionSlug)) {
    return collectionMetadata[slug as CollectionSlug];
  }
  const title = slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return {
    title: `${title} | OHIRAA`,
    description: "Explore fine gold and diamond jewellery from OHIRAA.",
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { slug } = await params;
  const { category } = await searchParams;
  if (slug === "rings") return <><Header /><RingsListing initialCategory={category} /><Footer /></>;
  if (slug === "necklaces") return <><Header /><NecklacesListing initialCategory={category} /><Footer /></>;
  if (slug === "bracelets") return <><Header /><BraceletsListing initialCategory={category} /><Footer /></>;
  if (slug === "earrings") return <><Header /><EarringsListing initialCategory={category} /><Footer /></>;
  if (slug === "for-him") return <><Header /><ForHimListing initialCategory={category} /><Footer /></>;
  const title = slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return <main className="placeholder-page"><Link href="/" className="footer-logo" aria-label="OHIRAA home"><Image src="/assets/logo-icons/logo%20.PNG" alt="OHIRAA swan logo" width={2000} height={2000} /></Link><p className="eyebrow">COLLECTION</p><h1>{title}</h1><p>This collection is being curated. Explore our featured pieces in the meantime.</p><Link className="text-link" href="/">Return to homepage →</Link></main>;
}
