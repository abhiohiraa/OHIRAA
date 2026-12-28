import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer } from "@/components/chrome";
import { BloomHero } from "@/components/bloom-hero";
import { BloomProductCarousel } from "@/components/bloom-product-carousel";
import { LookbookMasonryGallery } from "@/components/lookbook-masonry-gallery";
import { LookbookStorySection } from "@/components/lookbook-story-section";
import { lookbookCopy } from "@/lib/lookbook-collections";

const bloom = lookbookCopy.bloom;

export const metadata: Metadata = {
  title: "BLOOM | Look Book | OHIRAA",
  description: `${bloom.tagline} ${bloom.heroExcerpt}`,
};

const editorialImages = [
  { image: 11, alt: "Model in cream blazer wearing floral diamond earrings and necklace" },
  { image: 1, alt: "Diamond flower pendant on a fine chain" },
  { image: 3, alt: "Model resting hand near neck with floral diamond stud earrings" },
  { image: 2, alt: "Close profile portrait showcasing floral diamond earrings" },
  { image: 12, alt: "Floral diamond rings worn on the hand" },
  { image: 10, alt: "Model in blush pink blazer wearing floral diamond jewellery" },
];

export default function BloomEditorialPage() {
  return <>
    <Header />
    <main className="lookbook-page bloom-page">
      <nav className="lookbook-breadcrumb site-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/lookbook">Look Book</Link><span>›</span><span>BLOOM</span></nav>
      <BloomHero />
      <LookbookStorySection collection={bloom} />
      <section className="bloom-mosaic" aria-label="Bloom collection photography">
        {editorialImages.map(({ image, alt }, index) => <figure className={`bloom-mosaic-image bloom-mosaic-image-${index + 1}`} key={image}><Image src={`/assets/lookbook/bloom/image-${image}.png`} alt={alt} fill priority={index < 2} sizes="(max-width: 760px) 50vw, 42vw" /></figure>)}
        <div className="bloom-mosaic-note bloom-mosaic-note-one"><span>{bloom.mosaicNoteOne[0]}<br />{bloom.mosaicNoteOne[1]}<br />{bloom.mosaicNoteOne[2]}</span><i aria-hidden="true" /></div>
        <div className="bloom-mosaic-note bloom-mosaic-note-two"><span>{bloom.mosaicNoteTwo[0]}<br />{bloom.mosaicNoteTwo[1]}<br />{bloom.mosaicNoteTwo[2]}</span><i aria-hidden="true" /></div>
      </section>
      <LookbookMasonryGallery initialCollection="bloom" />
      <BloomProductCarousel />
    </main>
    <Footer />
  </>;
}
