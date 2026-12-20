"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import lookbookStyles from "./lookbook-showcase.module.css";

const HERO_SLIDE_INTERVAL_MS = 4500;
const LOOKBOOK_AUTO_ADVANCE_MS = 4200;
const LOOKBOOK_SLIDE_DURATION_MS = 1040;

const heroSlides = [
  { label: "Signature", src: "/assets/hero/banner-signature.png" },
  { label: "Black Friday", src: "/assets/hero/banner-black-friday.png" },
  { label: "Quiet Luxury", src: "/assets/hero/banner-quiet-luxury.png" },
  { label: "Modern Elegance", src: "/assets/hero/banner-modern-elegance.jpg" },
];

const lookbookCollections = [
  {
    id: "bloom",
    title: "THE BLOOM COLLECTION",
    shortTitle: "BLOOM",
    edition: "*FLORAL PAVÉ DIAMONDS",
    description:
      "Petals of pavé diamonds shaped to catch morning light with quiet poise. Each floral silhouette is balanced for effortless movement — luminous alone, yet composed to layer softly from dawn into evening.",
    href: "/lookbook/bloom",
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
    description:
      "Bold sculptural forms crafted in luminous 18k gold to move naturally with the body. Guided by proportion and tactility, every collar and hoop carries quiet warmth from sunlit afternoons into dusk.",
    href: "/lookbook/amore",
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
    description:
      "Pear-cut solitaire light tailored for clean silhouettes and understated poise. Designed with refined balance and lasting brilliance, each piece feels intuitive, personal, and quietly present every day.",
    href: "/lookbook/grace",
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

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % heroSlides.length);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  return <section className="hero" aria-label="Featured collection">
    <div className="hero-slides">{heroSlides.map((slide, index) => <div className={`hero-slide ${active === index ? "is-active" : ""}${index === 3 ? " hero-slide-modern" : ""}`} key={slide.label} aria-hidden={active !== index}><Image src={slide.src} alt="" fill sizes="100vw" priority={index === 0} loading="eager" style={index === 3 ? { objectPosition: "center 18%" } : undefined} /></div>)}</div>
    <div className={`hero-copy ${active === 0 ? "is-visible" : "is-hidden"}`} aria-hidden={active !== 0}><div className="hero-kicker"><span />TIMELESS ELEGANCE<span /></div><h1>OHIRAA</h1><p className="hero-tagline">Timeless Elegance. Forever Yours.</p><Link className="pill-button" href="/rings" tabIndex={active === 0 ? undefined : -1}>Explore Our Collection <span aria-hidden="true">→</span></Link></div>
    <div className={`hero-copy-center ${active === 3 ? "is-visible" : "is-hidden"}`} aria-hidden={active !== 3}><p className="hero-center-title">Where Craftsmanship Meets<br />Modern Elegance</p><Link className="hero-center-button" href="/#categories" tabIndex={active === 3 ? undefined : -1}>Shop the Collection</Link></div>
    <div className="hero-dots" aria-label="Choose hero slide">{heroSlides.map((slide, index) => <button key={slide.label} type="button" aria-label={`Show ${slide.label} slide`} aria-pressed={active === index} onClick={() => setActive(index)}><span className="hero-dot-indicator" aria-hidden="true" /></button>)}</div>
  </section>;
}

export function FeaturedCarousel() {
  const total = lookbookCollections.length;
  // Clone last slide before index 0 and first slide after last index for seamless infinite sliding
  const extendedSlides = [
    lookbookCollections[total - 1],
    ...lookbookCollections,
    lookbookCollections[0],
  ];

  const [trackPos, setTrackPos] = useState(1);
  const [isAnimating, setIsAnimating] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const isWrappingRef = useRef(false);

  const activeIndex = (((trackPos - 1) % total) + total) % total;

  const snapTo = useCallback((targetPos: number) => {
    setIsAnimating(false);
    setTrackPos(targetPos);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsAnimating(true);
        isWrappingRef.current = false;
      });
    });
  }, []);

  const stepBy = useCallback(
    (delta: 1 | -1) => {
      if (isWrappingRef.current) return;
      setIsAnimating(true);
      setTrackPos((pos) => {
        const next = pos + delta;
        if (next > total + 1 || next < 0) return pos;
        if (next === total + 1 || next === 0) {
          isWrappingRef.current = true;
        }
        return next;
      });
    },
    [total],
  );

  const goToIndex = useCallback(
    (targetIndex: number) => {
      if (isWrappingRef.current) return;
      const clamped = ((targetIndex % total) + total) % total;
      if (clamped === activeIndex) return;
      setIsAnimating(true);
      setTrackPos(clamped + 1);
    },
    [activeIndex, total],
  );

  // Fallback snap guard in case a tab switch skips transitionend while wrapping a cloned slide
  useEffect(() => {
    if (trackPos !== 0 && trackPos !== total + 1) return;
    const guard = window.setTimeout(() => {
      if (trackPos === total + 1) snapTo(1);
      else if (trackPos === 0) snapTo(total);
    }, LOOKBOOK_SLIDE_DURATION_MS + 120);
    return () => window.clearTimeout(guard);
  }, [trackPos, total, snapTo]);

  // Smooth continuous auto-advance (pauses only on hover or prefers-reduced-motion)
  useEffect(() => {
    if (isHovered || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      stepBy(1);
    }, LOOKBOOK_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [trackPos, isHovered, total, stepBy]);

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
    if (trackPos === total + 1) {
      snapTo(1);
    } else if (trackPos === 0) {
      snapTo(total);
    }
  };

  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const prevCollection = lookbookCollections[prevIndex];
  const current = lookbookCollections[activeIndex];
  const nextCollection = lookbookCollections[nextIndex];
  const progress = total > 1 ? activeIndex / (total - 1) : 0;

  return (
    <div
      className={lookbookStyles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Look Book collections"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
        <button
          type="button"
          className={`${lookbookStyles.flank} ${lookbookStyles.flankLeft}`}
          aria-label={`View previous collection: ${prevCollection.shortTitle}`}
          onClick={() => stepBy(-1)}
        >
          <span
            className={`${lookbookStyles.flankPiece} ${lookbookStyles.flankOuter}`}
            key={`left-outer-${prevCollection.id}`}
          >
            <Image
              src={prevCollection.flankImage}
              alt=""
              fill
              sizes="(max-width: 1024px) 0px, 170px"
              className={lookbookStyles.flankImg}
            />
          </span>
          <span
            className={lookbookStyles.flankPiece}
            key={`left-inner-${prevCollection.id}`}
          >
            <Image
              src={prevCollection.productImage}
              alt=""
              fill
              sizes="(max-width: 640px) 0px, (max-width: 1024px) 104px, 152px"
              className={lookbookStyles.flankImg}
            />
          </span>
        </button>

        <div className={lookbookStyles.pairViewport}>
          <div
            className={lookbookStyles.pairTrack}
            style={{
              transform: `translate3d(-${trackPos * 100}%, 0, 0)`,
              transition: isAnimating
                ? `transform ${LOOKBOOK_SLIDE_DURATION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`
                : "none",
            }}
            onTransitionEnd={handleTrackTransitionEnd}
          >
            {extendedSlides.map((item, slideIdx) => {
              const isClone = slideIdx === 0 || slideIdx === extendedSlides.length - 1;
              const isCurrentSlide = slideIdx === trackPos;
              return (
                <div
                  className={lookbookStyles.centerPair}
                  key={`${item.id}-${slideIdx}`}
                  aria-hidden={!isCurrentSlide || isClone}
                >
                  <Link
                    href={item.href}
                    className={lookbookStyles.mainCard}
                    aria-label={`Explore ${item.title}`}
                    tabIndex={isCurrentSlide && !isClone ? undefined : -1}
                  >
                    <Image
                      src={item.productImage}
                      alt={isClone ? "" : item.productAlt}
                      fill
                      priority={slideIdx === 1}
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 310px"
                      className={lookbookStyles.mainImg}
                    />
                    <span className={lookbookStyles.cornerScrim} aria-hidden="true" />
                    <span
                      className={`${lookbookStyles.cornerMeta} ${isCurrentSlide ? lookbookStyles.cornerMetaActive : ""}`}
                    >
                      <span className={lookbookStyles.cornerTitle}>{item.title}</span>
                      <span className={lookbookStyles.cornerEdition}>{item.edition}</span>
                    </span>
                  </Link>

                  <Link
                    href={item.href}
                    className={lookbookStyles.mainCard}
                    aria-label={`Open ${item.shortTitle} editorial lookbook`}
                    tabIndex={isCurrentSlide && !isClone ? undefined : -1}
                  >
                    <Image
                      src={item.editorialImage}
                      alt={isClone ? "" : item.editorialAlt}
                      fill
                      priority={slideIdx === 1}
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 310px"
                      className={lookbookStyles.mainImg}
                      style={{ objectPosition: item.editorialPosition }}
                    />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className={`${lookbookStyles.flank} ${lookbookStyles.flankRight}`}
          aria-label={`View next collection: ${nextCollection.shortTitle}`}
          onClick={() => stepBy(1)}
        >
          <span
            className={lookbookStyles.flankPiece}
            key={`right-inner-${nextCollection.id}`}
          >
            <Image
              src={nextCollection.productImage}
              alt=""
              fill
              sizes="(max-width: 640px) 0px, (max-width: 1024px) 104px, 152px"
              className={lookbookStyles.flankImg}
            />
          </span>
          <span
            className={`${lookbookStyles.flankPiece} ${lookbookStyles.flankOuter}`}
            key={`right-outer-${nextCollection.id}`}
          >
            <Image
              src={nextCollection.flankImage}
              alt=""
              fill
              sizes="(max-width: 1024px) 0px, 170px"
              className={lookbookStyles.flankImg}
            />
          </span>
        </button>
      </div>

      <div className={lookbookStyles.metaBlock}>
        <div className={lookbookStyles.indicatorRow}>
          <button
            type="button"
            className={lookbookStyles.arrowBtn}
            aria-label="Previous look book collection"
            onClick={() => stepBy(-1)}
          >
            ‹
          </button>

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

          <button
            type="button"
            className={lookbookStyles.arrowBtn}
            aria-label="Next look book collection"
            onClick={() => stepBy(1)}
          >
            ›
          </button>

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
  href: "/rings",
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
      href: "/necklaces?category=tennis-necklaces",
    },
    {
      name: "Solis Round Solitaire Pendant",
      price: "From $410",
      image: "/assets/megamenu/necklaces-solitaire-pendant.jpg",
      alt: "Fine gold chain with round solitaire diamond pendant",
      href: "/necklaces?category=solitaire-pendant-necklaces",
    },
    {
      name: "Pavé Diamond Tennis Bracelet",
      price: "From $1,000",
      image: "/assets/megamenu/bracelets-tennis.jpg",
      alt: "18k gold round-diamond tennis bracelet",
      href: "/bracelets?category=tennis-bracelets",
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
