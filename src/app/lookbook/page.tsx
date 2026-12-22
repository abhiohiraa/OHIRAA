import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";

import { lookbookCopy } from "@/lib/lookbook-collections";

export const metadata: Metadata = {
  title: "Look Book | OHIRAA",
  description: "Stories of brilliance, crafted to be worn.",
};

const stories = [
  { name: lookbookCopy.bloom.title, note: lookbookCopy.bloom.tagline, image: 1, href: lookbookCopy.bloom.href },
  { name: lookbookCopy.amore.title, note: lookbookCopy.amore.tagline, image: 3, href: lookbookCopy.amore.href },
  { name: lookbookCopy.grace.title, note: lookbookCopy.grace.tagline, image: 2, href: lookbookCopy.grace.href },
];

export default function LookBookPage() {
  return <>
    <Header />
    <main className="lookbook-page">
      <nav className="lookbook-breadcrumb site-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><span>Look Book</span></nav>
      <header className="lookbook-heading"><h1>Look Book</h1><p>Stories of brilliance, crafted to be worn.</p></header>
      <div className="lookbook-stories">
        {stories.map((story, index) => <article className={`lookbook-story ${index % 2 ? "is-reversed" : ""}`} key={story.name}>
          <Link className="lookbook-story-image" href={story.href} aria-label={`Explore ${story.name}`}><Image src={`/assets/lookbook/collection/image-${story.image}.png`} alt={`${story.name} fine jewellery campaign`} fill priority={index === 0} sizes="(max-width: 700px) 100vw, 60vw" /></Link>
          <div className="lookbook-story-copy"><p className="lookbook-index">0{index + 1} / THE COLLECTION</p><h2>{story.name}</h2><p>{story.note}</p><Link className="lookbook-outline-button" href={story.href}>Explore collection <span aria-hidden="true">→</span></Link></div>
        </article>)}
      </div>
    </main>
    <Footer />
  </>;
}

