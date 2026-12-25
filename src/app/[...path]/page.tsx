import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import AboutUsPage from "../about-us/page";
import { isCollectionSlug } from "@/lib/subcategory-routes";

export default async function DestinationPlaceholder({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.join("/") === "about-us") return <AboutUsPage />;
  if (path.length > 2 && path[0] && isCollectionSlug(path[0])) {
    notFound();
  }

  const title = path.at(-1)?.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ") || "Page";
  return <main className="placeholder-page"><Link href="/" className="footer-logo" aria-label="OHIRAA home"><Image src="/assets/logo-icons/logo%20.PNG" alt="OHIRAA swan logo" width={2000} height={2000} /></Link><p className="eyebrow">OHIRAA</p><h1>{title}</h1><p>This destination is a placeholder. Its page design and functionality have not been supplied yet.</p><Link className="text-link" href="/">Return to homepage →</Link></main>;
}
