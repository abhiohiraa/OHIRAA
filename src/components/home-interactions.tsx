"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import lookbookStyles from "./lookbook-showcase.module.css";

const HERO_SLIDE_INTERVAL_MS = 4500;

const heroSlides = [
  { label: "Signature", src: "/assets/hero/banner-signature.png" },
  { label: "Black Friday", src: "/assets/hero/banner-black-friday.png" },
  { label: "Quiet Luxury", src: "/assets/hero/banner-quiet-luxury.png" },
];

const lookbookCollections = [
  {
    id: "bloom",
    title: "BLOOM",
    craftNote: "Floral Pavé Diamonds",
    tagline: "A bloom of brilliance, forever.",
    summary: "Petals of pavé diamonds shaped to catch morning light with quiet poise.",
    ctaLabel: "Explore BLOOM Lookbook",
    href: "/lookbook/bloom",
    image: "/assets/lookbook/collection/image-1.png",
    alt: "Model in blush tailored blazer wearing OHIRAA BLOOM floral diamond pendant, earrings, and rings",
  },
  {
    id: "amore",
    title: "AMORE",
    craftNote: "18k Gold Medallions",
    tagline: "Bold elegance, redefined.",
    summary: "Sculptural gold medallions and architectural hoops crafted to layer from day to dusk.",
    ctaLabel: "Explore AMORE Lookbook",
    href: "/lookbook/amore",
    image: "/assets/lookbook/collection/image-3.png",
    alt: "Two models in ivory silk and black blazer wearing OHIRAA AMORE gold medallion necklaces and hoops",
  },
  {
    id: "grace",
    title: "GRACE",
    craftNote: "Pear-Cut Solitaires",
    tagline: "Everyday luxury, always.",
    summary: "Pear-cut solitaire light tailored for clean silhouettes from morning into evening.",
    ctaLabel: "Explore GRACE Lookbook",
    href: "/lookbook/grace",
    image: "/assets/lookbook/collection/image-2.png",
    alt: "Model in navy blazer against stone columns wearing OHIRAA GRACE pear-cut diamond pendant and drop earrings",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % heroSlides.length);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return <section className="hero" aria-label="Featured collection">
    <div className="hero-slides">{heroSlides.map((slide, index) => <div className={`hero-slide ${active === index ? "is-active" : ""}`} key={slide.label} aria-hidden={active !== index}><Image src={slide.src} alt="" fill sizes="100vw" priority={index === 0} loading="eager" /></div>)}</div>
    <div className={`hero-copy ${active === 0 ? "is-visible" : "is-hidden"}`} aria-hidden={active !== 0}><div className="hero-kicker"><span />TIMELESS ELEGANCE<span /></div><h1>OHIRAA</h1><p className="hero-tagline">Timeless Elegance. Forever Yours.</p><Link className="pill-button" href="/collections" tabIndex={active === 0 ? undefined : -1}>Explore Our Collection <span aria-hidden="true">→</span></Link></div>
    <div className="hero-dots" aria-label="Choose hero slide">{heroSlides.map((slide, index) => <button key={slide.label} type="button" aria-label={`Show ${slide.label} slide`} aria-pressed={active === index} onClick={() => setActive(index)}><Image src={`/assets/hero/slide${index + 1}-indicator.svg`} alt="" width={index === active ? 10 : 8} height={index === active ? 10 : 8} unoptimized /></button>)}</div>
  </section>;
}

export function FeaturedCarousel() {
  const total = lookbookCollections.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const touchStartX = useRef<number | null>(null);

  const rotateQueue = (nextIndex: number, direction: 1 | -1 = 1) => {
    const target = ((nextIndex % total) + total) % total;
    if (target === activeIndex) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setHasInteracted(true);
    setHasInteracted(true);
    setActiveIndex(target);
    void prefersReduced;
    void direction;
  };

  const current = lookbookCollections[activeIndex];

  return (
    <div className={lookbookStyles.stage}>
      <div
        className={lookbookStyles.context}
      >
        <h3 className={lookbookStyles.collectionTitle}>{current.title}</h3>
        <p className={lookbookStyles.collectionCraft}>
          <span className={lookbookStyles.craftDiamond} aria-hidden="true">
            ◇
          </span>
          <span>{current.craftNote}</span>
        </p>

        <div className={lookbookStyles.storyNote}>
          <p className={lookbookStyles.collectionSummary}>{current.summary}</p>
          <Link className={lookbookStyles.collectionCta} href={current.href}>
            <span className={lookbookStyles.ctaLabel}>{current.ctaLabel}</span>
            <span className={lookbookStyles.ctaMedallion} aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        <span className="sr-only" aria-live="polite">
          Showing {lookbookCollections[activeIndex].title} look book, {activeIndex + 1} of {total}.
        </span>
      </div>

      <div className={lookbookStyles.visualColumn}>
        <div
          className={lookbookStyles.visualWrap}
          aria-label="Look book collection circular carousel"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") rotateQueue(activeIndex + 1, 1);
            if (e.key === "ArrowLeft") rotateQueue(activeIndex - 1, -1);
          }}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 40) {
              rotateQueue(dx < 0 ? activeIndex + 1 : activeIndex - 1, dx < 0 ? 1 : -1);
            }
          }}
        >
          <div className={lookbookStyles.track}>
            {lookbookCollections.map((item, index) => {
              const slot = (index - activeIndex + total) % total;
              const isMain = slot === 0;
              const cardClasses = [
                lookbookStyles.card,
                !hasInteracted && isMain ? lookbookStyles.cardEntering : "",
              ]
                .filter(Boolean)
                .join(" ");

              const cardBody = (
                <>
                  <div className={lookbookStyles.cardMedia}>
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes={isMain ? "(max-width: 640px) 77vw, 38vw" : "(max-width: 640px) 20vw, 18vw"}
                      className={lookbookStyles.cardImg}
                      priority={index === 0}
                    />
                  </div>
                  <figcaption className={lookbookStyles.cardCaption}>
                    <span className={lookbookStyles.cardName}>{item.title}</span>
                    <span className={lookbookStyles.cardHint}>
                      {slot === 1 ? "Up next" : "In queue"}
                    </span>
                  </figcaption>
                </>
              );

              return (
                <figure
                  key={item.id}
                  className={cardClasses}
                  data-slot={slot}
                >
                  {isMain ? (
                    <Link
                      href={item.href}
                      className={lookbookStyles.cardTrigger}
                      aria-label={`Open ${item.title} look book`}
                    >
                      {cardBody}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={lookbookStyles.cardTrigger}
                      aria-label={`Bring ${item.title} look book to center`}
                      onClick={() => rotateQueue(index, 1)}
                    >
                      {cardBody}
                    </button>
                  )}
                </figure>
              );
            })}
          </div>
        </div>

        <div className={lookbookStyles.controlsBar}>
          <button
            type="button"
            className={`${lookbookStyles.navBtn} ${lookbookStyles.navBtnPrev}`}
            aria-label="Previous look book collection"
            onClick={() => rotateQueue(activeIndex - 1, -1)}
          >
            ‹
          </button>

          <div className={lookbookStyles.controlsCenter}>
            <p className={lookbookStyles.controlsCaption}>{current.tagline}</p>
            <div
              className={lookbookStyles.queueDots}
              role="group"
              aria-label="Choose look book collection"
            >
              {lookbookCollections.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={lookbookStyles.queueDot}
                  aria-label={`Show ${item.title} look book`}
                  aria-pressed={idx === activeIndex}
                  onClick={() => rotateQueue(idx, idx > activeIndex ? 1 : -1)}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`${lookbookStyles.navBtn} ${lookbookStyles.navBtnNext}`}
            aria-label="Next look book collection"
            onClick={() => rotateQueue(activeIndex + 1, 1)}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

const bestSellerShowcase = {
  href: "/collections/rings",
  featureImage: "/assets/products/image03-gold-ring-and-hoop-portrait.png",
  featureAlt: "Model wearing gold solitaire ring and hoop earrings",
  products: [
    {
      name: "Eternal Solis Ring",
      price: "From $490",
      image: "/assets/megamenu/rings-solitaire.jpg",
      alt: "18k yellow gold solitaire diamond ring",
      href: "/products/eternal-solis-ring",
    },
    {
      name: "Celeste Diamond Eternity Band",
      price: "From $670",
      image: "/assets/megamenu/rings-eternity.jpg",
      alt: "Full-circle diamond eternity band ring",
      href: "/products/eternal-solis-ring?item=celeste-diamond-eternity-band",
    },
    {
      name: "Emerald Ribbed Statement Ring",
      price: "From $850",
      image: "/assets/megamenu/rings-fashion.jpg",
      alt: "Sculptural gold and emerald gemstone fashion ring",
      href: "/products/eternal-solis-ring?item=emerald-ribbed-statement-ring",
    },
    {
      name: "Toi Et Moi Duo Ring",
      price: "From $750",
      image: "/assets/megamenu/rings-toi-et-moi.jpg",
      alt: "18k gold Toi et Moi emerald and pear diamond ring",
      href: "/products/eternal-solis-ring?item=toi-et-moi-duo-ring",
    },
    {
      name: "Lumière Diamond Tennis Necklace",
      price: "From $1,570",
      image: "/assets/megamenu/necklaces-tennis.jpg",
      alt: "Diamond tennis necklace in 18k gold",
      href: "/collections/necklaces?category=tennis-necklaces",
    },
    {
      name: "Solis Round Solitaire Pendant",
      price: "From $410",
      image: "/assets/megamenu/necklaces-solitaire-pendant.jpg",
      alt: "Fine gold chain with round solitaire diamond pendant",
      href: "/collections/necklaces?category=solitaire-pendant-necklaces",
    },
    {
      name: "Pavé Diamond Tennis Bracelet",
      price: "From $1,000",
      image: "/assets/megamenu/bracelets-tennis.jpg",
      alt: "18k gold round-diamond tennis bracelet",
      href: "/collections/bracelets?category=tennis-bracelets",
    },
    {
      name: "Diamond Floral Stud Earrings",
      price: "From $300",
      image: "/assets/megamenu/earrings-stud.jpg",
      alt: "Pair of classic round brilliant diamond stud earrings",
      href: "/collections/earrings",
    },
  ],
};

export function BestSellersSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const scrollPosRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          scrollPosRef.current += 38 * dt;
          if (scrollPosRef.current >= halfWidth) {
            scrollPosRef.current -= halfWidth;
          }
          track.scrollLeft = scrollPosRef.current;
        }
      } else {
        scrollPosRef.current = track.scrollLeft;
      }

      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth > 0 && track.scrollLeft >= halfWidth) {
      track.scrollLeft -= halfWidth;
    }
    scrollPosRef.current = track.scrollLeft;
  };

  const stepCarousel = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    const firstCard = track.querySelector<HTMLElement>(".best-sellers-card");
    const stepSize = firstCard ? firstCard.offsetWidth + 20 : 240;

    if (halfWidth > 0) {
      if (direction < 0 && track.scrollLeft < stepSize) {
        track.scrollLeft += halfWidth;
        scrollPosRef.current = track.scrollLeft;
      } else if (direction > 0 && track.scrollLeft + stepSize >= halfWidth) {
        track.scrollLeft -= halfWidth;
        scrollPosRef.current = track.scrollLeft;
      }
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * stepSize,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section className="best-sellers section-pad" aria-labelledby="best-sellers-title">
      <div className="best-sellers-header">
        <h2 id="best-sellers-title">BEST SELLERS</h2>
      </div>

      <div className="best-sellers-grid">
        <Link href={bestSellerShowcase.href} className="best-sellers-feature">
          <Image
            src={bestSellerShowcase.featureImage}
            alt={bestSellerShowcase.featureAlt}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 900px) 92vw, 20vw"
          />
          <span className="best-sellers-cta">View Products</span>
        </Link>

        <div
          className="best-sellers-track-wrap"
          onMouseEnter={() => { pausedRef.current = true; }}
          onMouseLeave={() => { pausedRef.current = false; }}
          onFocus={() => { pausedRef.current = true; }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              pausedRef.current = false;
            }
          }}
        >
          <div
            ref={trackRef}
            className="best-sellers-track"
            onScroll={handleTrackScroll}
            onPointerDown={() => { pausedRef.current = true; }}
            onPointerUp={() => { pausedRef.current = false; }}
            onPointerCancel={() => { pausedRef.current = false; }}
          >
            {[0, 1].map((copyIndex) =>
              bestSellerShowcase.products.map((product) => (
                <Link
                  href={product.href}
                  className="best-sellers-card"
                  key={`${copyIndex}-${product.name}`}
                  aria-hidden={copyIndex === 1}
                  tabIndex={copyIndex === 1 ? -1 : undefined}
                >
                  <div className="best-sellers-thumb">
                    <Image
                      src={product.image}
                      alt={copyIndex === 1 ? "" : product.alt}
                      fill
                      sizes="(max-width: 640px) 44vw, (max-width: 900px) 30vw, 18vw"
                    />
                  </div>
                  <h3 className="best-sellers-name">{product.name}</h3>
                  <p className="best-sellers-price">{product.price}</p>
                </Link>
              )),
            )}
          </div>

          <button
            type="button"
            className="best-sellers-arrow best-sellers-arrow-prev"
            aria-label="Previous best sellers"
            onClick={() => stepCarousel(-1)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="best-sellers-arrow best-sellers-arrow-next"
            aria-label="Next best sellers"
            onClick={() => stepCarousel(1)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

export function HomeInteractions({ items, answers }: { items: string[]; answers: string[] }) {
  return <div className="faq-list">{items.map((question, index) => <details className="faq-item" key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answers[index]}</p></details>)}</div>;
}
