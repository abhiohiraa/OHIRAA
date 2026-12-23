"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import styles from "@/app/about-us/about-us.module.css";

const experienceCopy =
  "With over 19 years of diamond industry experience, our foundation lies in understanding every stage of a diamond’s journey. From sourcing and precision manufacturing to expert cutting, polishing and fine jewellery creation, we bring together technical knowledge and refined craftsmanship. With expertise spanning 12+ distinctive diamond shapes, OHIRAA represents a new expression of luxury, built upon years of industry experience.";

export function AboutOfferings() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const copy = copyRef.current;
    if (!copy) {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    section.classList.add(styles.offerReady);
    const words = Array.from(section.querySelectorAll<HTMLElement>(`.${styles.offerWord}`));
    const revealEntrance = () => {
      section.classList.add(styles.offerEntered);
    };

    if (motionQuery.matches || !("IntersectionObserver" in window)) {
      revealEntrance();
      words.forEach((word) => { word.style.opacity = "1"; });
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) revealEntrance();
    }, { threshold: 0.12 });
    observer.observe(section);

    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const travel = window.innerHeight + rect.height * 0.72;
        const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.82 - rect.top) / travel));
        section.style.setProperty("--offer-reveal", progress.toFixed(4));
        words.forEach((word) => {
          const start = Number(word.style.getPropertyValue("--word-start"));
          const opacity = Math.max(0.3, Math.min(1, 0.3 + (progress - start) * 18));
          word.style.opacity = opacity.toFixed(3);
        });
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const words = experienceCopy.split(" ");

  return (
    <section
      ref={sectionRef}
      className={styles.offerSection}
      id="diamond-journey"
      aria-labelledby="diamond-journey-title"
    >
      <div className={`${styles.offerContainer} ${styles.offerGrid}`}>
        <div className={styles.offerLeft}>
          <h2 id="diamond-journey-title" className={styles.offerLabel}>
            The Journey Beyond Brilliance
          </h2>
          <figure className={styles.offerMedia}>
            <Image
              src="/assets/appointment/appointment-feature.png"
              alt="Hands wearing emerald and diamond rings alongside stacked fine jewellery bracelets"
              fill
              sizes="(max-width: 640px) 62vw, 240px"
              className={styles.offerImage}
            />
          </figure>
        </div>

        <p ref={copyRef} className={styles.offerCopy} aria-label={experienceCopy}>
          {words.map((word, index) => (
            <span
              aria-hidden="true"
              className={styles.offerWord}
              style={{ "--word-start": index / words.length } as CSSProperties}
              key={`${index}-${word}`}
            >{word}{index < words.length - 1 ? " " : ""}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
