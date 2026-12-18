import Link from "next/link";
import { Header, Footer } from "@/components/chrome";
import { EarringsListing } from "@/components/earrings-listing";
import { RingsListing } from "@/components/rings-listing";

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
  if (slug === "earrings") return <><Header /><EarringsListing /><Footer /></>;
  const title = slug.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return <main className="placeholder-page"><Link href="/" className="footer-logo">OHIRAA</Link><p className="eyebrow">COLLECTION</p><h1>{title}</h1><p>This collection is being curated. Explore our featured pieces in the meantime.</p><Link className="text-link" href="/">Return to homepage →</Link></main>;
}
