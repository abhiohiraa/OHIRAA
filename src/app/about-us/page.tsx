import type { Metadata } from "next";
import Image from "next/image";
import { AboutJourney } from "@/components/about-journey";
import { Header, Footer } from "@/components/chrome";

export const metadata: Metadata = {
  title: "About OHIRAA | Timeless Elegance. Enduring Value.",
  description: "With over 19 years of diamond industry experience, OHIRAA brings together diamond expertise, contemporary luxury and refined craftsmanship.",
};

export default function AboutUsPage() {
  return <>
    <Header />
    <main className="taste-about-page" id="about-top">
      <section className="taste-about-hero" aria-labelledby="about-title">
        <div className="taste-hero-object" aria-hidden="true">
          <Image src="/assets/categories/rings-poster.png" alt="" fill priority sizes="(max-width: 640px) 118vw, 80vw" />
        </div>
        <div className="taste-hero-copy">
          <h1 id="about-title"><span>About</span><span>OHIRAA</span></h1>
          <p>Where Heritage Finds Its Horizon.</p>
          <a className="taste-hero-action" href="#diamond-journey">Follow the diamond journey <span aria-hidden="true">↘</span></a>
        </div>
      </section>

      <section className="taste-journey" id="diamond-journey" aria-labelledby="journey-title">
        <AboutJourney />
        <figure className="taste-journey-image">
          <Image src="/assets/appointment/appointment-feature.png" alt="Jewellery worn on the hands and wrist" fill sizes="(max-width: 640px) 86vw, 44vw" />
        </figure>
      </section>

      <section className="taste-cut-story" aria-labelledby="cut-title">
        <div className="taste-cut-visual">
          <span className="taste-cut-disc" aria-hidden="true" />
          <Image src="/assets/collections/customized-stud-earrings-diamond-shape-options.png" alt="A study of diamond shapes used in fine jewellery" width={1024} height={1024} sizes="(max-width: 640px) 80vw, 43vw" />
        </div>
        <div className="taste-cut-copy">
          <h2 id="cut-title">Vision Beyond Boundaries</h2>
          <p>OHIRAA envisions a distinguished presence in the global fine-jewellery industry, bringing together diamond expertise and contemporary luxury. With an international outlook across 8+ markets, we aspire to build meaningful global partnerships, embrace evolving design perspectives and introduce exceptional craftsmanship to a wider world.</p>
          <a href="#house-facts">Discover what drives us <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="taste-house-facts" id="house-facts" aria-labelledby="house-facts-title">
        <h2 id="house-facts-title">Driven By Purpose</h2>
        <p className="taste-purpose-copy">Our mission is to redefine modern fine jewellery through exceptional craftsmanship, distinctive designs and an unwavering commitment to innovation. We aim to create meaningful jewellery that reflects personal expression, enduring beauty and contemporary elegance.</p>
        <div className="taste-fact"><strong>19+</strong><span>years of diamond industry experience</span></div>
        <div className="taste-fact"><strong>12+</strong><span>distinctive diamond shapes</span></div>
        <div className="taste-fact"><strong>8+</strong><span>markets in our international outlook</span></div>
      </section>

      <section className="taste-about-closing" id="about-contact" aria-label="Luxury Rings and Timeless Elegance">
        <Image
          src="/assets/about/Luxury Rings and Timeless Elegance.png"
          alt="Luxury rings and timeless elegance — More than jewelry, a reflection of your story, your style, and your essence."
          width={1717}
          height={916}
          sizes="100vw"
          className="taste-closing-banner"
        />
        <div className="taste-closing-wordmark" aria-hidden="true">OHIRAA</div>
      </section>
    </main>
    <Footer />
  </>;
}
