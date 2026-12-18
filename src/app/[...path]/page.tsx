import Link from "next/link";
import AboutUsPage from "../about-us/page";

export default async function DestinationPlaceholder({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.join("/") === "about-us") return <AboutUsPage />;

  const title = path.at(-1)?.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ") || "Page";
  return <main className="placeholder-page"><Link href="/" className="footer-logo">OHIRAA</Link><p className="eyebrow">OHIRAA</p><h1>{title}</h1><p>This destination is a placeholder. Its page design and functionality have not been supplied yet.</p><Link className="text-link" href="/">Return to homepage →</Link></main>;
}
