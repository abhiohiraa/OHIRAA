"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/about-us/about-us.module.css";

const facts = [
  { value: 19, suffix: "+", label: "years of diamond industry experience" },
  { value: 12, suffix: "+", label: "distinctive diamond shapes" },
  { value: 8, suffix: "+", label: "markets in our international outlook" },
] as const;

export function AboutHouseFacts() {
  const sectionRef = useRef<HTMLElement>(null);
  const [counts, setCounts] = useState<number[]>(() => facts.map((item) => item.value));
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    let frameId = 0;

    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const duration = 700;
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts(facts.map((item) => Math.round(item.value * eased)));
        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        }
      };

      setCounts(facts.map(() => 0));
      frameId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      className={styles.statsSection}
      id="house-facts"
      aria-labelledby="house-facts-title"
      ref={sectionRef}
    >
      <div className={styles.statsBanner}>
        <Image
          src="/assets/about/Gold%20Floral%20Diamond%20Bangle%20on%20Burgundy%20Silk.png"
          alt=""
          fill
          sizes="100vw"
          className={styles.statsBannerImage}
        />
        <span className={styles.statsBannerScrim} aria-hidden="true" />
        <div className={styles.statsBannerInner}>
          <div className={styles.statsBannerCopy}>
            <h2 id="house-facts-title" className={styles.statsHeading}>
              Driven By Purpose
            </h2>
            <p className={styles.statsIntro}>
              Our mission is to redefine modern fine jewellery through exceptional
              craftsmanship, distinctive designs and an unwavering commitment to
              innovation. We aim to create meaningful jewellery that reflects personal
              expression, enduring beauty and contemporary elegance.
            </p>
          </div>
        </div>
      </div>

      <div className={styles.statsStrip}>
        <div className={`${styles.container} ${styles.statsGrid}`}>
          {facts.map((item, index) => (
            <div className={styles.statItem} key={item.label}>
              <p className={styles.statValue}>
                <span aria-hidden="true">
                  {counts[index]}
                  {item.suffix}
                </span>
                <span className="sr-only">
                  {item.value}
                  {item.suffix}
                </span>
              </p>
              <p className={styles.statLabel}>{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
