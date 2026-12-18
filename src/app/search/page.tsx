import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { SearchPageView } from "@/components/search-page-view";
export const metadata: Metadata = { title: "Search Jewellery | OHIRAA", description: "Search the OHIRAA fine jewellery collections." };
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
 const params = await searchParams;
 const query = Array.isArray(params.q) ? params.q[0] : params.q;
 return <><Header /><SearchPageView initialQuery={query} /><Footer /></>;
}
