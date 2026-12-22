import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer } from "@/components/chrome";
import { BloomHero, type LookbookHeroFrame } from "@/components/bloom-hero";
import { LookbookStorySection } from "@/components/lookbook-story-section";
import storyStyles from "@/components/lookbook-story.module.css";
import { lookbookCopy } from "@/lib/lookbook-collections";

const grace = lookbookCopy.grace;

export const metadata: Metadata = {
  title: "GRACE | Look Book | OHIRAA",
  description: `${grace.tagline} ${grace.heroExcerpt}`,
};

const heroFrames: LookbookHeroFrame[] = [
  { src: "/assets/lookbook/collection/image-2.png", alt: "Model in navy blazer wearing OHIRAA GRACE pear-cut diamond jewellery" },
  { src: "/assets/products/image01-gold-bracelets.png", alt: "Gold tennis and link bracelets styled on a wrist" },
  { src: "/assets/megamenu/bracelets-cuff.jpg", alt: "Sculptural twisted 18K yellow gold open cuff bangle" },
  { src: "/assets/megamenu/rings-eternity.jpg", alt: "Full-circle diamond eternity band ring" },
];

const editorialImages = [
  { src: "/assets/lookbook/collection/image-2.png", alt: "GRACE editorial campaign featuring pear-cut diamond jewellery" },
  { src: "/assets/megamenu/bracelets-cuff.jpg", alt: "Twisted 18K gold open cuff bangle" },
  { src: "/assets/megamenu/necklaces-tennis.jpg", alt: "18K gold round brilliant diamond tennis necklace" },
  { src: "/assets/products/image02-stacked-bangles.png", alt: "Stacked sculpted gold bangles worn in sunlight" },
  { src: "/assets/megamenu/bracelets-tennis.jpg", alt: "18K yellow gold diamond tennis bracelet" },
  { src: "/assets/megamenu/rings-solitaire.jpg", alt: "Classic 18K gold solitaire diamond ring" },
];

export default function GraceEditorialPage() {
  return <>
    <Header />
    <main className="lookbook-page bloom-page">
      <nav className="lookbook-breadcrumb site-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/lookbook">Look Book</Link><span>›</span><span>GRACE</span></nav>
      <BloomHero
        title={grace.title}
        tagline={grace.tagline}
        description={grace.heroExcerpt}
        frames={heroFrames}
      />
      <LookbookStorySection collection={grace} />
      <section className="bloom-mosaic" aria-label="Grace collection photography">
        {editorialImages.map(({ src, alt }, index) => (
          <figure className={`bloom-mosaic-image bloom-mosaic-image-${index + 1}`} key={src}>
            <Image src={src} alt={alt} fill priority={index < 2} sizes="(max-width: 760px) 50vw, 42vw" />
          </figure>
        ))}
        <div className="bloom-mosaic-note bloom-mosaic-note-one">
          <span>{grace.mosaicNoteOne[0]}<br />{grace.mosaicNoteOne[1]}<br />{grace.mosaicNoteOne[2]}</span>
          <i aria-hidden="true" />
        </div>
        <div className="bloom-mosaic-note bloom-mosaic-note-two">
          <span>{grace.mosaicNoteTwo[0]}<br />{grace.mosaicNoteTwo[1]}<br />{grace.mosaicNoteTwo[2]}</span>
          <i aria-hidden="true" />
        </div>
      </section>
      <div className={storyStyles.ctaWrap}>
        <Link className={storyStyles.cta} href="/bracelets">
          <span>Explore the collection</span>
          <span className={storyStyles.ctaArrow} aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
    <Footer />
  </>;
}
