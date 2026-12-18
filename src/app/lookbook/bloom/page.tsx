import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header, Footer } from "@/components/chrome";
import { BloomProductCarousel } from "@/components/bloom-product-carousel";
import { BloomHero } from "@/components/bloom-hero";

export const metadata: Metadata = { title: "BLOOM | Look Book | OHIRAA", description: "A celebration of floral-inspired fine jewellery by OHIRAA." };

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
      <div className="lookbook-breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/lookbook">Lookbook</Link><span>›</span><span>BLOOM</span></div>
      <BloomHero />
      <section className="bloom-story" aria-labelledby="bloom-story-title">
        <span className="bloom-story-rule" aria-hidden="true" />
        <h2 id="bloom-story-title">THE FLORAL STORY</h2>
        <p>Where every petal tells a story. A whisper of petals, a dance of light.<br />Nature&apos;s beauty, captured in brilliance bright.<br />Inspired by flowers that gracefully unfold,<br />Each creation reflects nature&apos;s dream.</p>
        <span className="bloom-story-rule" aria-hidden="true" />
      </section>
      <section className="bloom-mosaic" aria-label="Bloom collection photography">
        {editorialImages.map(({ image, alt }, index) => <figure className={`bloom-mosaic-image bloom-mosaic-image-${index + 1}`} key={image}><Image src={`/assets/lookbook/bloom/image-${image}.png`} alt={alt} fill priority={index < 2} sizes="(max-width: 760px) 50vw, 42vw" /></figure>)}
        <div className="bloom-mosaic-note bloom-mosaic-note-one"><span>A Collection<br />of Timeless<br />Beauty</span><i aria-hidden="true" /></div>
        <div className="bloom-mosaic-note bloom-mosaic-note-two"><span>Grace<br />in the Details</span><i aria-hidden="true" /></div>
      </section>
      <BloomProductCarousel />
    </main>
    <Footer />
  </>;
}
