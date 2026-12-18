import type { Metadata } from "next";
import Image from "next/image";
import { AboutJourney } from "@/components/about-journey";
import { Header, Footer } from "@/components/chrome";

export const metadata: Metadata = {
  title: "About OHIRAA | Timeless Elegance. Enduring Value.",
  description: "Discover OHIRAA’s diamond expertise, considered craft and personal approach to fine jewellery.",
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
          <p>Nineteen years of diamond expertise, from the first cut to the piece you keep.</p>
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
          <h2 id="cut-title">Twelve shapes.<br />Endless ways to shine.</h2>
          <p>Our diamond expertise spans more than twelve distinctive shapes. Each one gives light a different path—and every design a character of its own.</p>
          <a href="#house-facts">Explore the OHIRAA point of view <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="taste-house-facts" id="house-facts" aria-labelledby="house-facts-title">
        <h2 id="house-facts-title">Experience shapes what we make.<br />Perspective shapes where we take it.</h2>
        <div className="taste-fact"><strong>19+</strong><span>years in diamonds</span></div>
        <div className="taste-fact"><strong>12+</strong><span>distinctive diamond shapes</span></div>
        <div className="taste-fact"><strong>8+</strong><span>markets in our outlook</span></div>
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
