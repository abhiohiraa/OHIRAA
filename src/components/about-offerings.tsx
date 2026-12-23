"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/about-us/about-us.module.css";

const journeyLines = [
  "Sourcing",
  "Precision Manufacturing",
  "Expert Cutting",
  "Polishing",
  "Fine Jewellery Creation",
  "Technical Knowledge",
  "Refined Craftsmanship",
  "Distinctive Designs",
] as const;

export function AboutOfferings() {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      lineRefs.current.forEach((node) => {
        if (!node) return;
        node.style.setProperty("--line-opacity", "1");
        node.style.setProperty("--line-shift", "0px");
      });
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      // Reveal each line smoothly from dim/offset as it moves up into the viewport.
      const startY = vh * 0.96;
      const endY = vh * 0.44;
      const span = Math.max(1, startY - endY);

      lineRefs.current.forEach((node, index) => {
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const lineCenter = rect.top + rect.height * 0.5;
        const raw = (startY - lineCenter) / span - index * 0.03;
        const progress = Math.max(0, Math.min(1, raw));
        const eased = 1 - Math.pow(1 - progress, 2);

        const opacity = 0.2 + eased * 0.8;
        const shift = (1 - eased) * 20;

        node.style.setProperty("--line-opacity", opacity.toFixed(3));
        node.style.setProperty("--line-shift", `${shift.toFixed(1)}px`);
      });
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.offerSection}
      id="diamond-journey"
      aria-labelledby="diamond-journey-title"
    >
      <div className={`${styles.container} ${styles.offerGrid}`}>
        <h2 id="diamond-journey-title" className={styles.offerLabel}>
          The Journey Beyond Brilliance
        </h2>

        <ul className={styles.offerList}>
          {journeyLines.map((line, index) => (
            <li
              key={line}
              ref={(el) => {
                lineRefs.current[index] = el;
              }}
              className={styles.offerLine}
            >
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
