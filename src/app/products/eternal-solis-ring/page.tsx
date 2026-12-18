import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { EternalSolisProduct } from "@/components/eternal-solis-product";

export const metadata: Metadata = { title: "Eternal Solis Ring | OHIRAA", description: "A radiant diamond ring in a warm gold setting, crafted to mark a moment that lasts." };

export default async function EternalSolisRingPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string }>;
}) {
  const { item } = await searchParams;
  return <><Header /><EternalSolisProduct selectedSlug={item} /><Footer /></>;
}
