import type { Metadata } from "next";
import Image from "next/image";
import { AboutHouseFacts } from "@/components/about-house-facts";
import { AboutOfferings } from "@/components/about-offerings";
import { Footer, Header } from "@/components/chrome";
import styles from "./about-us.module.css";

export const metadata: Metadata = {
  title: "About OHIRAA | Where Heritage Finds Its Horizon.",
  description:
    "With over 19 years of diamond industry experience, our foundation lies in understanding every stage of a diamond’s journey.",
};

export default function AboutUsPage() {
  return (
    <>
      <Header />
      <main className={styles.page} id="about-top">
        <section className={styles.hero} aria-labelledby="about-title">
          <div className={styles.heroMedia} aria-hidden="true">
            <Image
              src="/assets/categories/rings-poster.png"
              alt=""
              fill
              priority
              sizes="(max-width: 640px) 100vw, 68vw"
              className={styles.heroImage}
            />
          </div>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <h1 id="about-title" className={styles.heroTitle}>
                <span>About</span>
                <span>OHIRAA</span>
              </h1>
              <p className={styles.heroTagline}>Where Heritage Finds Its Horizon.</p>
              <a className={styles.heroButton} href="#diamond-journey">
                Follow the diamond journey{" "}
                <span className={styles.heroButtonArrow} aria-hidden="true">
                  ›
                </span>
              </a>
            </div>
          </div>
        </section>

        <AboutOfferings />

        <section
          className={styles.storySection}
          id="vision"
          aria-labelledby="vision-title"
        >
          <div className={`${styles.container} ${styles.storyGrid}`}>
            <h2 id="vision-title" className={styles.storyLabel}>
              Vision Beyond Boundaries
            </h2>
            <div className={styles.storyContent}>
              <p className={styles.storyParagraph}>
                OHIRAA envisions a distinguished presence in the global fine-jewellery
                industry, bringing together diamond expertise and contemporary luxury.
                With an international outlook across 8+ markets, we aspire to build
                meaningful global partnerships, embrace evolving design perspectives and
                introduce exceptional craftsmanship to a wider world.
              </p>
              <figure className={styles.storyMedia}>
                <Image
                  src="/assets/about/Crafting Gold in a Sunlit Atelier.png"
                  alt="A jeweller carefully setting a gold ring at a sunlit atelier workbench"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 900px) 92vw, 82vw"
                  className={styles.storyImage}
                />
              </figure>
            </div>
          </div>
        </section>

        <AboutHouseFacts />

        <section
          className={styles.closing}
          id="about-contact"
          aria-label="Luxury Rings and Timeless Elegance"
        >
          <Image
            src="/assets/about/Luxury Rings and Timeless Elegance.png"
            alt="Luxury rings and timeless elegance — More than jewelry, a reflection of your story, your style, and your essence."
            width={1717}
            height={916}
            sizes="100vw"
            className={styles.closingImage}
          />
          <span className={styles.closingScrim} aria-hidden="true" />
          <div className={styles.closingWordmark} aria-hidden="true">
            OHIRAA
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
