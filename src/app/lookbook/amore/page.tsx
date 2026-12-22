import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer } from "@/components/chrome";
import { BloomHero, type LookbookHeroFrame } from "@/components/bloom-hero";
import { LookbookStorySection } from "@/components/lookbook-story-section";
import storyStyles from "@/components/lookbook-story.module.css";
import { lookbookCopy } from "@/lib/lookbook-collections";

const amore = lookbookCopy.amore;

export const metadata: Metadata = {
  title: "AMORE | Look Book | OHIRAA",
  description: `${amore.tagline} ${amore.heroExcerpt}`,
};

const heroFrames: LookbookHeroFrame[] = [
  { src: "/assets/lookbook/collection/image-3.png", alt: "Two models wearing OHIRAA AMORE gold medallion necklaces and hoops" },
  { src: "/assets/products/image03-gold-ring-and-hoop-portrait.png", alt: "Portrait featuring sculpted gold ring and hoop earrings" },
  { src: "/assets/megamenu/necklaces-statement.jpg", alt: "18K gold botanical statement collar necklace" },
  { src: "/assets/megamenu/rings-toi-et-moi.jpg", alt: "18K gold Toi et Moi emerald and pear diamond ring" },
];

const editorialImages = [
  { src: "/assets/lookbook/collection/image-3.png", alt: "AMORE editorial campaign featuring 18K gold jewellery" },
  { src: "/assets/megamenu/necklaces-statement.jpg", alt: "Sculpted 18K gold leaf statement necklace" },
  { src: "/assets/megamenu/rings-toi-et-moi.jpg", alt: "Toi Et Moi diamond ring in 18K yellow gold" },
  { src: "/assets/products/image05-smiling-jewellery-model.png", alt: "Smiling portrait showcasing warm gold earrings" },
  { src: "/assets/megamenu/earrings-hoops.jpg", alt: "18K gold and diamond pavé oval hoop earrings" },
  { src: "/assets/megamenu/necklaces-choker.jpg", alt: "Curved gold and diamond lattice collar necklace" },
];

export default function AmoreEditorialPage() {
  return <>
    <Header />
    <main className="lookbook-page bloom-page">
      <nav className="lookbook-breadcrumb site-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/lookbook">Look Book</Link><span>›</span><span>AMORE</span></nav>
      <BloomHero
        title={amore.title}
        tagline={amore.tagline}
        description={amore.heroExcerpt}
        frames={heroFrames}
      />
      <LookbookStorySection collection={amore} />
      <section className="bloom-mosaic" aria-label="Amore collection photography">
        {editorialImages.map(({ src, alt }, index) => (
          <figure className={`bloom-mosaic-image bloom-mosaic-image-${index + 1}`} key={src}>
            <Image src={src} alt={alt} fill priority={index < 2} sizes="(max-width: 760px) 50vw, 42vw" />
          </figure>
        ))}
        <div className="bloom-mosaic-note bloom-mosaic-note-one">
          <span>{amore.mosaicNoteOne[0]}<br />{amore.mosaicNoteOne[1]}<br />{amore.mosaicNoteOne[2]}</span>
          <i aria-hidden="true" />
        </div>
        <div className="bloom-mosaic-note bloom-mosaic-note-two">
          <span>{amore.mosaicNoteTwo[0]}<br />{amore.mosaicNoteTwo[1]}<br />{amore.mosaicNoteTwo[2]}</span>
          <i aria-hidden="true" />
        </div>
      </section>
      <div className={storyStyles.ctaWrap}>
        <Link className={storyStyles.cta} href="/necklaces">
          <span>Explore the collection</span>
          <span className={storyStyles.ctaArrow} aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
    <Footer />
  </>;
}
