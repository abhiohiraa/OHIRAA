"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CarouselArrow } from "@/components/carousel-arrow";
import { heroSlides } from "@/lib/home-hero-slides";
import { lookbookCopy } from "@/lib/lookbook-collections";
import lookbookStyles from "./lookbook-showcase.module.css";

const HERO_SLIDE_INTERVAL_MS = 4500;
const LOOKBOOK_AUTO_ADVANCE_MS = 6200;
const LOOKBOOK_OFFSETS = [-2, -1, 0, 1, 2] as const;

const lookbookCollections = [
  {
    id: "bloom",
    title: "THE BLOOM COLLECTION",
    shortTitle: "BLOOM",
    edition: "*FLORAL PAVÉ DIAMONDS",
    description: lookbookCopy.bloom.showcaseDescription,
    href: lookbookCopy.bloom.href,
    productImage: "/assets/lookbook/bloom/image-6.png",
    productAlt: "Marquise diamond floral pendant necklace on an ivory studio surface",
    flankImage: "/assets/lookbook/bloom/image-13.png",
    flankAlt: "Pair of diamond floral stud earrings from the BLOOM collection",
    editorialImage: "/assets/lookbook/collection/image-1.png",
    editorialAlt: "Model in blush tailored blazer wearing OHIRAA BLOOM floral diamond pendant, earrings, and rings",
    editorialPosition: "42% 20%",
  },
  {
    id: "amore",
    title: "THE AMORE COLLECTION",
    shortTitle: "AMORE",
    edition: "*18K GOLD SCULPTURAL",
    description: lookbookCopy.amore.showcaseDescription,
    href: lookbookCopy.amore.href,
    productImage: "/assets/megamenu/necklaces-statement.jpg",
    productAlt: "Sculptural 18k gold leaf statement collar necklace on an ivory studio surface",
    flankImage: "/assets/megamenu/earrings-hoops.jpg",
    flankAlt: "Pair of diamond-paved 18k gold hoop earrings from the AMORE collection",
    editorialImage: "/assets/lookbook/collection/image-3.png",
    editorialAlt: "Two models in ivory silk and black blazer wearing OHIRAA AMORE gold medallion necklaces and hoops",
    editorialPosition: "50% 18%",
  },
  {
    id: "grace",
    title: "THE GRACE COLLECTION",
    shortTitle: "GRACE",
    edition: "*PEAR-CUT SOLITAIRES",
    description: lookbookCopy.grace.showcaseDescription,
    href: lookbookCopy.grace.href,
    productImage: "/assets/megamenu/rings-toi-et-moi.jpg",
    productAlt: "Emerald and pear-cut diamond Toi et Moi ring in 18k yellow gold on an ivory surface",
    flankImage: "/assets/megamenu/bracelets-cuff.jpg",
    flankAlt: "Sculptural twisted 18k gold cuff bracelet from the GRACE collection",
    editorialImage: "/assets/lookbook/collection/image-2.png",
    editorialAlt: "Model in navy blazer against stone columns wearing OHIRAA GRACE pear-cut diamond pendant and drop earrings",
    editorialPosition: "44% 18%",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [preloadRest, setPreloadRest] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setPreloadRest(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % heroSlides.length);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return <section className="hero" aria-label="Featured collection">
    <div className="hero-slides">{heroSlides.map((slide, index) => <div className={`hero-slide ${active === index ? "is-active" : ""}${index === 3 ? " hero-slide-modern" : ""}`} key={slide.label} aria-hidden={active !== index}><Image src={slide.src} alt="" fill sizes="100vw" priority={index === 0} loading={index === 0 || preloadRest || active === index ? "eager" : "lazy"} style={index === 3 ? { objectPosition: "center 18%" } : undefined} /></div>)}</div>
    <div className={`hero-copy ${active === 0 ? "is-visible" : "is-hidden"}`} aria-hidden={active !== 0}><div className="hero-kicker"><span />TIMELESS ELEGANCE<span /></div><h1>OHIRAA</h1><p className="hero-tagline">Timeless Elegance. Forever Yours.</p><Link className="pill-button" href="/rings" tabIndex={active === 0 ? undefined : -1}>Explore Our Collection <span aria-hidden="true">→</span></Link></div>
    <div className={`hero-copy-center ${active === 3 ? "is-visible" : "is-hidden"}`} aria-hidden={active !== 3}><p className="hero-center-title">Where Craftsmanship Meets<br />Modern Elegance</p><Link className="hero-center-button" href="/#categories" tabIndex={active === 3 ? undefined : -1}>Shop the Collection</Link></div>
    <div className="hero-dots" aria-label="Choose hero slide">{heroSlides.map((slide, index) => <button key={slide.label} type="button" aria-label={`Show ${slide.label} slide`} aria-pressed={active === index} onClick={() => setActive(index)}><span className="hero-dot-indicator" aria-hidden="true" /></button>)}</div>
  </section>;
}

export function FeaturedCarousel() {
  const total = lookbookCollections.length;
  // Unwrapped monotonic step counter lets every collection slide smoothly from
  // right flank -> center hero -> left flank -> offscreen with zero teleporting.
  const [step, setStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const activeIndex = ((step % total) + total) % total;

  const stepBy = useCallback((delta: number) => {
    setStep((current) => current + delta);
  }, []);

  const goToIndex = useCallback(
    (targetIndex: number) => {
      const normalized = ((targetIndex % total) + total) % total;
      setStep((current) => {
        const curIdx = ((current % total) + total) % total;
        let diff = normalized - curIdx;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff === 0 ? current : current + diff;
      });
    },
    [total],
  );

  // Slow calm auto-advance (pauses while hovered/focused or when reduced motion is preferred)
  useEffect(() => {
    if (isPaused || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      stepBy(1);
    }, LOOKBOOK_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [step, isPaused, total, stepBy]);

  const current = lookbookCollections[activeIndex];
  const progress = total > 1 ? activeIndex / (total - 1) : 0;

  // Render a 5-slot orbital window keyed by unwrapped epoch so DOM nodes persist
  // as they glide continuously from right -> center -> left.
  const orbitItems = LOOKBOOK_OFFSETS.map((offset) => {
    const epoch = step + offset;
    const itemIndex = ((epoch % total) + total) % total;
    return {
      epoch,
      offset,
      item: lookbookCollections[itemIndex],
    };
  });

  return (
    <div
      className={lookbookStyles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Look Book collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") stepBy(1);
        if (e.key === "ArrowLeft") stepBy(-1);
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 40) {
          stepBy(dx < 0 ? 1 : -1);
        }
      }}
    >
      <div className={lookbookStyles.stage}>
        {orbitItems.map(({ epoch, offset, item }) => {
          const slotState =
            offset === 0
              ? "center"
              : offset === -1
                ? "left"
                : offset === 1
                  ? "right"
                  : offset < -1
                    ? "farLeft"
                    : "farRight";
          const isCenter = offset === 0;
          const isFlank = offset === -1 || offset === 1;

          return (
            <div
              key={epoch}
              className={lookbookStyles.orbitSlot}
              data-slot={slotState}
              aria-hidden={!isCenter}
            >
              {/* Outer monochrome companion piece that rides alongside the flank item */}
              <div className={lookbookStyles.outerPiece} aria-hidden="true">
                <Image
                  src={item.flankImage}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 0px, 160px"
                  className={lookbookStyles.outerImg}
                />
              </div>

              {/* Primary jewellery image — glides smoothly from right flank into center hero */}
              {isCenter ? (
                <Link
                  href={item.href}
                  className={lookbookStyles.productCard}
                  aria-label={`Explore ${item.title}`}
                >
                  <Image
                    src={item.productImage}
                    alt={item.productAlt}
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 310px"
                    className={lookbookStyles.productImg}
                  />
                  <span className={lookbookStyles.cornerScrim} aria-hidden="true" />
                  <span className={lookbookStyles.cornerMeta}>
                    <span className={lookbookStyles.cornerTitle}>{item.title}</span>
                    <span className={lookbookStyles.cornerEdition}>{item.edition}</span>
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  className={`${lookbookStyles.productCard} ${lookbookStyles.flankButton}`}
                  aria-label={
                    offset === -1
                      ? `View previous collection: ${item.shortTitle}`
                      : `View next collection: ${item.shortTitle}`
                  }
                  tabIndex={isFlank ? undefined : -1}
                  onClick={() => stepBy(offset)}
                >
                  <Image
                    src={item.productImage}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 0px, (max-width: 1024px) 22vw, 310px"
                    className={lookbookStyles.productImg}
                  />
                </button>
              )}

              {/* Editorial campaign portrait — glides softly open beside the center product */}
              <Link
                href={item.href}
                className={lookbookStyles.editorialCard}
                aria-label={`Open ${item.shortTitle} editorial lookbook`}
                tabIndex={isCenter ? undefined : -1}
              >
                <Image
                  src={item.editorialImage}
                  alt={isCenter ? item.editorialAlt : ""}
                  fill
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 310px"
                  className={lookbookStyles.editorialImg}
                  style={{ objectPosition: item.editorialPosition }}
                />
              </Link>
            </div>
          );
        })}
      </div>

      <div className={lookbookStyles.metaBlock}>
        <div className={lookbookStyles.indicatorRow}>
          <CarouselArrow
            type="button"
            className={lookbookStyles.arrowBtn}
            direction="previous"
            aria-label="Previous look book collection"
            onClick={() => stepBy(-1)}
          />

          <div
            className={lookbookStyles.track}
            style={{ ["--progress" as string]: String(progress) }}
            role="group"
            aria-label="Choose look book collection"
          >
            <span className={lookbookStyles.trackLine} aria-hidden="true" />
            <span className={lookbookStyles.trackDot} aria-hidden="true" />
            <div className={lookbookStyles.trackStops}>
              {lookbookCollections.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={lookbookStyles.trackStop}
                  aria-label={`Show ${item.title}`}
                  aria-pressed={idx === activeIndex}
                  onClick={() => goToIndex(idx)}
                />
              ))}
            </div>
          </div>

          <CarouselArrow
            type="button"
            className={lookbookStyles.arrowBtn}
            direction="next"
            aria-label="Next look book collection"
            onClick={() => stepBy(1)}
          />

          <span className={lookbookStyles.counter} aria-live="polite">
            {activeIndex + 1}/{total}
          </span>
        </div>

        <p className={lookbookStyles.description} key={`desc-${current.id}`}>
          {current.description}
        </p>

        <Link className={lookbookStyles.exploreLink} href={current.href}>
          Explore {current.shortTitle} Lookbook <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

const bestSellerShowcase = {
  href: "/best-selling-jewelry",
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
      href: "/products/celeste-diamond-eternity-band",
    },
    {
      name: "Emerald Ribbed Statement Ring",
      price: "From $850",
      image: "/assets/megamenu/rings-fashion.jpg",
      alt: "Sculptural gold and emerald gemstone fashion ring",
      href: "/products/emerald-ribbed-statement-ring",
    },
    {
      name: "Toi Et Moi Duo Ring",
      price: "From $750",
      image: "/assets/megamenu/rings-toi-et-moi.jpg",
      alt: "18k gold Toi et Moi emerald and pear diamond ring",
      href: "/products/toi-et-moi-duo-ring",
    },
    {
      name: "Lumière Diamond Tennis Necklace",
      price: "From $1,570",
      image: "/assets/megamenu/necklaces-tennis.jpg",
      alt: "Diamond tennis necklace in 18k gold",
      href: "/necklaces/tennis-necklaces",
    },
    {
      name: "Solis Round Solitaire Pendant",
      price: "From $410",
      image: "/assets/megamenu/necklaces-solitaire-pendant.jpg",
      alt: "Fine gold chain with round solitaire diamond pendant",
      href: "/necklaces/solitaire-pendant-necklaces",
    },
    {
      name: "Pavé Diamond Tennis Bracelet",
      price: "From $1,000",
      image: "/assets/megamenu/bracelets-tennis.jpg",
      alt: "18k gold round-diamond tennis bracelet",
      href: "/bracelets/tennis-bracelets",
    },
    {
      name: "Diamond Floral Stud Earrings",
      price: "From $300",
      image: "/assets/megamenu/earrings-stud.jpg",
      alt: "Pair of classic round brilliant diamond stud earrings",
      href: "/earrings",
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

          <CarouselArrow
            type="button"
            className="best-sellers-arrow best-sellers-arrow-prev"
            direction="previous"
            aria-label="Previous best sellers"
            onClick={() => stepCarousel(-1)}
          />
          <CarouselArrow
            type="button"
            className="best-sellers-arrow best-sellers-arrow-next"
            direction="next"
            aria-label="Next best sellers"
            onClick={() => stepCarousel(1)}
          />
        </div>
      </div>
    </section>
  );
}

export function HomeInteractions({ items, answers }: { items: string[]; answers: string[] }) {
  const [openItems, setOpenItems] = useState<Set<string>>(() => new Set());

  return <div className="faq-list">{items.map((question, index) => {
    const isOpen = openItems.has(question);
    const answerId = `faq-answer-${index}`;
    return <div className={`faq-item${isOpen ? " is-open" : ""}`} key={question}>
      <button className="faq-question" type="button" aria-expanded={isOpen} aria-controls={answerId} onClick={() => setOpenItems((current) => {
        const next = new Set(current);
        if (next.has(question)) next.delete(question);
        else next.add(question);
        return next;
      })}>{question}<span aria-hidden="true">+</span></button>
      <div className="faq-answer" id={answerId} aria-hidden={!isOpen}><div className="faq-answer-inner"><p>{answers[index]}</p></div></div>
    </div>;
  })}</div>;
}

export function CollectionReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsVisible(true);
      observer.disconnect();
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`collection-reveal${isVisible ? " is-visible" : ""}`}>{children}</div>;
}

export function AnimatedHouseStats({ items }: { items: readonly { value: number; suffix: string; label: string }[] }) {
  const containerRef = useRef<HTMLDListElement>(null);
  const [counts, setCounts] = useState<number[]>(() => items.map(() => 0));
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCounts(items.map((item) => item.value));
      return;
    }

    let frameId = 0;
    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const duration = 1400;
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCounts(items.map((item) => Math.round(item.value * eased)));
        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        }
      };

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
  }, [items]);

  return (
    <dl className="founder-stats" ref={containerRef} aria-label="OHIRAA house milestones">
      {items.map((item, index) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            <span aria-hidden="true">{counts[index]}{item.suffix}</span>
            <span className="sr-only">{item.value}{item.suffix}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
