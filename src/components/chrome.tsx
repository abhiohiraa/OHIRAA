"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { useCart } from "./cart-context";
import { FlowingMenu } from "./flowing-menu";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import {
  getCategoryHref,
  getCategoryOrSubcategoryHref,
  isCollectionSlug,
} from "@/lib/subcategory-routes";
import { policySlugByTitle } from "@/lib/policies";

const links = ["Rings", "Necklaces", "Bracelets", "Earrings", "For Him", "Look Book"];
const announcements = [
  "Discover Fine Lab-Grown Diamond Jewellery — Crafted to Order",
  "Custom & Made-to-Order Creations — Tailored to Agreed Specifications",
  "Transparent Product Details & Confirmed Quotations Before Every Order",
];
const priceRanges = [
  { label: "Under $270", value: "0-270" },
  { label: "$270 – $1,080", value: "270-1080" },
  { label: "$1,080 – $2,710", value: "1080-2710" },
  { label: "$2,710 & Above", value: "2710-plus" },
];
const metalTones = [
  { label: "Yellow", value: "yellow-gold", swatch: "#d6ad55" },
  { label: "White", value: "white-gold", swatch: "#d9d6d0" },
  { label: "Rose", value: "rose-gold", swatch: "#c98f7b" },
];
const lookbookCollections = [
  { text: "BLOOM", link: "/lookbook/bloom", image: "/assets/lookbook/collection/image-1.png", note: "Where every petal tells a story." },
  { text: "AMORE", link: "/lookbook/amore", image: "/assets/lookbook/collection/image-3.png", note: "Where every jewel holds a little love." },
  { text: "GRACE", link: "/lookbook/grace", image: "/assets/lookbook/collection/image-2.png", note: "Where timeless beauty meets effortless elegance." },
];
type MenuCategory = { title: string; image?: string; alt?: string };
const categoryImages: Record<string, MenuCategory> = {
  "Solitaire Rings": { title: "Solitaire Rings", image: "megamenu/rings-solitaire.jpg", alt: "18k yellow gold solitaire diamond ring" },
  "Eternity Bands": { title: "Eternity Bands", image: "megamenu/rings-eternity.jpg", alt: "Full-circle diamond eternity band ring" },
  "Fashion Rings": { title: "Fashion Rings", image: "megamenu/rings-fashion.jpg", alt: "Sculptural gold and emerald gemstone fashion ring" },
  "Toi Et Moi Rings": { title: "Toi Et Moi Rings", image: "megamenu/rings-toi-et-moi.jpg", alt: "18k gold Toi et Moi emerald and pear diamond ring" },
  "Cocktail Rings": { title: "Cocktail Rings", image: "megamenu/rings-cocktail.jpg", alt: "Art Deco sapphire and diamond cocktail ring" },
  "Tennis Necklaces": { title: "Tennis Necklaces", image: "megamenu/necklaces-tennis.jpg", alt: "Diamond tennis necklace in 18k gold" },
  "Layered Necklaces": { title: "Layered Necklaces", image: "megamenu/necklaces-layered.jpg", alt: "Triple-layered gold chain necklace with diamond stations" },
  "Solitaire Pendant Necklaces": { title: "Solitaire Pendant Necklaces", image: "megamenu/necklaces-solitaire-pendant.jpg", alt: "Fine gold chain with round solitaire diamond pendant" },
  "Initial Pendant Necklaces": { title: "Initial Pendant Necklaces", image: "megamenu/necklaces-initial-pendant.jpg", alt: "Fine gold chain with polished initial pendant" },
  "Statement Necklaces": { title: "Statement Necklaces", image: "megamenu/necklaces-statement.jpg", alt: "Sculpted gold leaf-motif V-shaped statement necklace" },
  "Choker & Collar Necklaces": { title: "Choker & Collar Necklaces", image: "megamenu/necklaces-choker.jpg", alt: "Curved gold and diamond pavé collar choker necklace" },
  "Pearl Necklaces": { title: "Pearl Necklaces", image: "megamenu/necklaces-pearl.jpg", alt: "Classic white pearl strand necklace with gold clasp" },
  Mangalsutra: { title: "Mangalsutra", image: "megamenu/necklaces-mangalsutra.jpg", alt: "Minimal gold and black beaded mangalsutra with diamond pendant" },
  "Tennis Bracelets": { title: "Tennis Bracelets", image: "megamenu/bracelets-tennis.jpg", alt: "18k gold round-diamond tennis bracelet" },
  "Cuff Bracelet / Bangles": { title: "Cuff Bracelet / Bangles", image: "megamenu/bracelets-cuff.jpg", alt: "Sculptural twisted 18k yellow gold open cuff bangle" },
  "Chain Bracelets": { title: "Chain Bracelets", image: "megamenu/bracelets-chain.jpg", alt: "Polished 18k gold curb-link chain bracelet" },
  "Charm Bracelets": { title: "Charm Bracelets", image: "megamenu/bracelets-charm.jpg", alt: "Delicate 18k gold chain bracelet with diamond charms" },
  "Stud Earrings": { title: "Stud Earrings", image: "megamenu/earrings-stud.jpg", alt: "Pair of classic round brilliant diamond stud earrings" },
  "Hoops & Huggies Earrings": { title: "Hoops & Huggies Earrings", image: "megamenu/earrings-hoops.jpg", alt: "Pair of 18k gold and pavé diamond oval hoop huggie earrings" },
  "Drop & Dangle Earrings": { title: "Drop & Dangle Earrings", image: "megamenu/earrings-drop.jpg", alt: "Pair of diamond and green gemstone drop earrings" },
  "Cocktail & Statement Earrings": { title: "Cocktail & Statement Earrings", image: "megamenu/earrings-cocktail.jpg", alt: "Pair of sapphire and aquamarine floral statement earrings" },
  "Rings for Him": { title: "Rings", image: "megamenu/him-rings.jpg", alt: "Men's polished 18k yellow gold signet ring" },
  "Chains & Pendants": { title: "Chains & Pendants", image: "megamenu/him-chains-pendants.jpg", alt: "Men's gold curb chain with rectangular tag pendant" },
  "Bracelets for Him": { title: "Bracelets", image: "megamenu/him-bracelets.jpg", alt: "Men's structured 18k yellow gold link bracelet" },
  Watches: { title: "Watches", image: "megamenu/him-watches.jpg", alt: "Luxury 18k gold dress watch with black dial" },
  Brooches: { title: "Brooches", image: "megamenu/him-brooches.jpg", alt: "18k yellow gold botanical lapel brooch" },
  Cufflinks: { title: "Cufflinks", image: "megamenu/him-cufflinks.jpg", alt: "Pair of brushed 18k yellow gold rectangular cufflinks" },
  "Shirt Studs & Pins": { title: "Shirt Studs & Pins", image: "megamenu/him-shirt-studs.jpg", alt: "18k gold shirt studs and collar pin set" },
};
const menuCategories = (names: string[]) => names.map((name) => categoryImages[name]!);
const megaMenus: Record<string, { categories: MenuCategory[]; featureImage: string; featureAlt: string; featureTitle: string }> = {
  Rings: {
    categories: menuCategories(["Solitaire Rings", "Eternity Bands", "Fashion Rings", "Toi Et Moi Rings", "Cocktail Rings"]),
    featureImage: "products/image03-gold-ring-and-hoop-portrait.png",
    featureAlt: "Gold ring and hoop earrings worn by a model",
    featureTitle: "Find your ring. Find your style.",
  },
  Necklaces: {
    categories: menuCategories(["Tennis Necklaces", "Layered Necklaces", "Solitaire Pendant Necklaces", "Initial Pendant Necklaces", "Statement Necklaces", "Choker & Collar Necklaces", "Pearl Necklaces", "Mangalsutra"]),
    featureImage: "categories/necklaces-poster.png",
    featureAlt: "Gold necklace with a star pendant",
    featureTitle: "Necklaces for every neckline.",
  },
  Bracelets: {
    categories: menuCategories(["Tennis Bracelets", "Cuff Bracelet / Bangles", "Chain Bracelets", "Charm Bracelets"]),
    featureImage: "products/image01-gold-bracelets.png",
    featureAlt: "Gold bracelets styled on a wrist",
    featureTitle: "A finishing touch, made yours.",
  },
  Earrings: {
    categories: menuCategories(["Stud Earrings", "Hoops & Huggies Earrings", "Drop & Dangle Earrings", "Cocktail & Statement Earrings"]),
    featureImage: "products/image05-smiling-jewellery-model.png",
    featureAlt: "Gold earrings worn by a model",
    featureTitle: "A little brilliance, every day.",
  },
  "For Him": {
    categories: menuCategories(["Rings for Him", "Chains & Pendants", "Bracelets for Him", "Watches", "Brooches", "Cufflinks", "Shirt Studs & Pins"]),
    featureImage: "categories/for-him-poster.png",
    featureAlt: "Men’s gold link bracelet with black accents",
    featureTitle: "Distinctive by design.",
  },
};

function slugify(value: string) {
  return value.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");
}

export function Header() {
  const { totalCount, openCart } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [browseSection, setBrowseSection] = useState<"Category" | "Price" | "Metal Tone">("Category");
  const [selectedPrice, setSelectedPrice] = useState<string | null>(null);
  const [selectedMetal, setSelectedMetal] = useState<string | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  const [announcementState, setAnnouncementState] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });
  const [announcementPaused, setAnnouncementPaused] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const searchBarRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (announcementPaused || announcements.length <= 1) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      setAnnouncementState((prev) => ({
        current: (prev.current + 1) % announcements.length,
        previous: prev.current,
      }));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [announcementPaused]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSearchOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (searchBarRef.current?.contains(target) || target.closest(".header-search")) return;
      setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [searchOpen]);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function openMenu(category: string) {
    setSearchOpen(false);
    if (activeMenu !== category) {
      setBrowseSection("Category");
      setSelectedPrice(null);
      setSelectedMetal(null);
    }
    setActiveMenu(category);
  }

  function getFilteredCollectionHref() {
    const query = new URLSearchParams();
    if (selectedPrice) query.set("price", selectedPrice);
    if (selectedMetal) query.set("metalTone", selectedMetal);
    const search = query.toString();
    const baseSlug = slugify(activeMenu ?? "rings");
    const basePath = isCollectionSlug(baseSlug) ? getCategoryHref(baseSlug) : `/${baseSlug}`;
    return `${basePath}${search ? `?${search}` : ""}`;
  }

  function renderMegaMenu() {
    if (activeMenu === "Look Book") {
      return <div className="mega-menu mega-menu-lookbook" id="mega-menu-look-book" role="region" aria-label="Look Book collections"><FlowingMenu items={lookbookCollections} /></div>;
    }
    if (!activeMenu) return null;

    const activeMenuSlug = slugify(activeMenu);
    const activeCollectionHref = isCollectionSlug(activeMenuSlug)
      ? getCategoryHref(activeMenuSlug)
      : `/${activeMenuSlug}`;

    return <div className="mega-menu" id={`mega-menu-${activeMenuSlug}`} role="region" aria-label={`${activeMenu} menu`}>
      <div className="mega-menu-browse" aria-label="Browse jewellery">
        {(["Category", "Price", "Metal Tone"] as const).map((section) => <button className={browseSection === section ? "mega-menu-browse-active" : ""} type="button" key={section} aria-pressed={browseSection === section} onClick={() => setBrowseSection(section)}>{section}</button>)}
      </div>
      <div className="mega-menu-content">
        {browseSection === "Category" && <div className="mega-menu-categories">
          {megaMenus[activeMenu].categories.map((category) => {
            const categoryHref = isCollectionSlug(activeMenuSlug)
              ? getCategoryOrSubcategoryHref(activeMenuSlug, category.title)
              : `/${activeMenuSlug}`;
            return <Link className="mega-menu-category" href={categoryHref} key={category.title} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>
              {category.image && <span className="mega-menu-image"><Image src={`/assets/${category.image}`} alt={category.alt ?? ""} width={260} height={260} sizes="(max-width: 900px) 34vw, 13vw" /></span>}
              <span>{category.title}</span>
            </Link>;
          })}
        </div>}
        {browseSection === "Price" && <div className="mega-menu-choices" aria-label="Select a price range">
          <div className="mega-menu-price-tiles">{priceRanges.map((range) => <button className={selectedPrice === range.value ? "is-selected" : ""} type="button" key={range.value} aria-pressed={selectedPrice === range.value} onClick={() => setSelectedPrice(selectedPrice === range.value ? null : range.value)}><span className="mega-menu-price-emblem" aria-hidden="true">$</span>{range.label}</button>)}</div>
          <CollectionDiscovery href={getFilteredCollectionHref()} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>View all {activeMenu}</CollectionDiscovery>
        </div>}
        {browseSection === "Metal Tone" && <div className="mega-menu-choices" aria-label="Select a metal tone">
          <div className="mega-menu-tone-tiles">{metalTones.map((tone) => <button className={selectedMetal === tone.value ? "is-selected" : ""} type="button" key={tone.value} aria-pressed={selectedMetal === tone.value} onClick={() => setSelectedMetal(selectedMetal === tone.value ? null : tone.value)}><span className="mega-menu-tone-image" style={{ "--metal-swatch": tone.swatch } as CSSProperties} aria-hidden="true" />{tone.label}</button>)}</div>
          <CollectionDiscovery href={getFilteredCollectionHref()} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>View all {activeMenu}</CollectionDiscovery>
        </div>}
      </div>
      <aside className="mega-menu-feature">
        <div className="mega-menu-feature-image"><Image src={`/assets/${megaMenus[activeMenu].featureImage}`} alt={megaMenus[activeMenu].featureAlt} fill sizes="(max-width: 900px) 30vw, 18vw" /></div>
        <h2>{megaMenus[activeMenu].featureTitle}</h2>
        <Link href={activeCollectionHref} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>Explore now <span aria-hidden="true">→</span></Link>
      </aside>
    </div>;
  }

  return <>
    <header className="site-header" ref={headerRef}>
      <div
        className="announcement-bar"
        onMouseEnter={() => setAnnouncementPaused(true)}
        onMouseLeave={() => setAnnouncementPaused(false)}
        onFocus={() => setAnnouncementPaused(true)}
        onBlur={() => setAnnouncementPaused(false)}
      >
        <a className="announcement-contact announcement-contact-left" href="tel:+9198725686910">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span>+91 98725686910</span>
        </a>
        <div className="announcement-ticker" role="region" aria-label="Store announcements">
          {announcements.map((text, index) => {
            const isActive = index === announcementState.current;
            const isExiting = index === announcementState.previous && index !== announcementState.current;
            const hasEntered = isActive && announcementState.previous !== null;
            if (!isActive && !isExiting) return null;
            return (
              <span
                key={`${index}-${isActive ? "in" : "out"}`}
                className={`announcement-item${hasEntered ? " is-entering" : isActive ? " is-active" : " is-exiting"}`}
                aria-hidden={!isActive}
              >
                {text}
              </span>
            );
          })}
        </div>
        <a className="announcement-contact announcement-contact-right" href="mailto:support@ohira.com">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M22 6l-10 7L2 6" />
          </svg>
          <span>support@ohira.com</span>
        </a>
      </div>
      <div className="header-main">
        <div className="header-left"><Link href="/contact">CONTACT US</Link><button className="header-search desktop-search" type="button" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg></button></div>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
        <Link className="logo" href="/" aria-label="OHIRAA home">OHIRAA</Link>
        <div className="header-actions">
          <button className="header-search mobile-search" type="button" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg></button>
          <Link href="/account" aria-label="Account"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" /></svg></Link>
          <Link href="/wishlist" aria-label="Wishlist"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19.5s-6.8-4.3-6.8-9.3A3.9 3.9 0 0 1 12 7.5a3.9 3.9 0 0 1 6.8 2.7c0 5-6.8 9.3-6.8 9.3z" /></svg></Link>
          <button className="bag-link" type="button" onClick={openCart} aria-label={`Shopping bag, ${totalCount} items`}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 8.5h11l1 11h-13l1-11z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg><span className="cart-count">{totalCount}</span></button>
        </div>
      </div>
      {searchOpen && !isStuck && (
        <form
          ref={searchBarRef}
          action="/search"
          className="search-form"
          role="search"
          aria-label="Search OHIRAA jewellery"
        >
          <div className="search-form-pill">
            <svg className="search-form-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4 4" />
            </svg>
            <input
              autoFocus
              name="q"
              type="search"
              placeholder="Search rings, necklaces, earrings..."
              aria-label="Search jewellery"
            />
            <button type="submit" className="search-form-submit">Search</button>
          </div>
          <button
            type="button"
            className="search-form-close"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </form>
      )}
    </header>
    <div className={`sticky-header-bar ${isStuck ? "is-visible" : ""}`} aria-hidden={!isStuck} inert={!isStuck} onMouseLeave={() => setActiveMenu(null)} onKeyDown={(event) => { if (event.key === "Escape") setActiveMenu(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveMenu(null); }}>
      <Link className="sticky-header-logo" href="/" aria-label="OHIRAA home">
        <Image src="/assets/logo-icons/ohiraa-swan-mark.png" alt="" width={691} height={818} className="sticky-header-mark" />
        <span>OHIRAA</span>
      </Link>
      <nav className="sticky-header-links" aria-label="Jewellery categories">
        {links.map((link) => link === "Look Book"
          ? <Link className={`sticky-header-link ${activeMenu === link ? "is-active" : ""}`} key={link} href="/lookbook" aria-haspopup="true" aria-expanded={activeMenu === link} aria-controls="mega-menu-look-book" onMouseEnter={() => openMenu(link)} onFocus={() => openMenu(link)} onClick={() => setActiveMenu(null)}>{link}</Link>
          : <Link className={`sticky-header-link ${activeMenu === link ? "is-active" : ""}`} key={link} href={`/${slugify(link)}`} onMouseEnter={() => openMenu(link)} onFocus={() => openMenu(link)} onClick={() => setActiveMenu(null)}>{link}</Link>)}
      </nav>
      <div className="sticky-header-actions">
        <Link className="sticky-header-contact" href="/contact">Contact Us</Link>
        <button className="header-search sticky-header-search" type="button" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg></button>
        <Link href="/account" aria-label="Account"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" /></svg></Link>
        <Link href="/wishlist" aria-label="Wishlist"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19.5s-6.8-4.3-6.8-9.3A3.9 3.9 0 0 1 12 7.5a3.9 3.9 0 0 1 6.8 2.7c0 5-6.8 9.3-6.8 9.3z" /></svg></Link>
        <button className="bag-link" type="button" onClick={openCart} aria-label={`Shopping bag, ${totalCount} items`}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 8.5h11l1 11h-13l1-11z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg><span className="cart-count">{totalCount}</span></button>
      </div>
      {searchOpen && isStuck && <form ref={searchBarRef} action="/search" className="search-form sticky-search-form" role="search" aria-label="Search OHIRAA jewellery">
        <div className="search-form-pill">
          <svg className="search-form-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
          <input autoFocus name="q" type="search" placeholder="Search rings, necklaces, earrings..." aria-label="Search jewellery" />
          <button type="submit" className="search-form-submit">Search</button>
        </div>
        <button type="button" className="search-form-close" aria-label="Close search" onClick={() => setSearchOpen(false)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </form>}
      {isStuck && renderMegaMenu()}
    </div>
    <nav className={`category-nav ${isStuck ? "is-stuck" : ""} ${activeMenu ? "has-mega-menu" : ""}`} aria-label="Jewellery categories" onMouseLeave={() => setActiveMenu(null)} onKeyDown={(event) => { if (event.key === "Escape") setActiveMenu(null); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveMenu(null); }}>
      <div className="category-nav-links">
        {links.map((link) => link === "Look Book"
          ? <Link className={`lookbook-link ${activeMenu === link ? "is-active" : ""}`} key={link} href="/lookbook" aria-haspopup="true" aria-expanded={activeMenu === link} aria-controls="mega-menu-look-book" onMouseEnter={() => openMenu(link)} onFocus={() => openMenu(link)} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>{link}</Link>
          : <Link className={`category-trigger ${activeMenu === link ? "is-active" : ""}`} key={link} href={`/${slugify(link)}`} onMouseEnter={() => openMenu(link)} onFocus={() => openMenu(link)} onClick={() => { setActiveMenu(null); setMenuOpen(false); }}>{link}</Link>)}
      </div>
      {!isStuck && renderMegaMenu()}
    </nav>
    <MobileNavDrawer
      open={menuOpen}
      onClose={() => setMenuOpen(false)}
      links={links}
      megaMenus={megaMenus}
      priceRanges={priceRanges}
      metalTones={metalTones}
      lookbookCollections={lookbookCollections}
      slugify={slugify}
    />
  </>;
}

function CollectionDiscovery({ href, onClick, children }: { href: string; onClick: () => void; children: ReactNode }) {
  return <div className="mega-menu-discovery"><span className="mega-menu-discovery-image" aria-hidden="true" /><span className="mega-menu-discovery-copy"><strong>Discover the OHIRAA collection</strong><small>Fine jewellery for every occasion</small></span><Link href={href} onClick={onClick}>{children} <span aria-hidden="true">→</span></Link></div>;
}

const SHOW_FOOTER_BOTTOM = false;

type FooterLinkItem = { label: string; href: string };

const exploreLinks: FooterLinkItem[] = [
  { label: "About Us", href: "/about-us" },
  { label: "Collections", href: "/rings" },
  { label: "Blog & Journal", href: "/blog" },
  { label: "Lab-Grown Diamonds", href: `/policies#${policySlugByTitle["Lab-Grown Diamonds Information"] ?? "terms-of-use-6"}` },
  { label: "Book an Appointment", href: "/contact?topic=appointment" },
];

const customerCareLinks: FooterLinkItem[] = [
  { label: "FAQ", href: "/#faq" },
  { label: "Shipping & Delivery", href: `/policies#${policySlugByTitle["Shipping & Delivery"] ?? "terms-of-use-15"}` },
  { label: "International Orders & Customs", href: `/policies#${policySlugByTitle["International Orders & Customs"] ?? "terms-of-use-16"}` },
  { label: "Returns, Refunds & Exchanges", href: `/policies#${policySlugByTitle["Returns, Refunds & Exchanges"] ?? "terms-of-use-17"}` },
  { label: "Order Modification & Cancellation", href: `/policies#${policySlugByTitle["Order Modification & Cancellation"] ?? "terms-of-use-14"}` },
  { label: "Jewellery Care & Maintenance", href: `/policies#${policySlugByTitle["Jewellery Care & Maintenance"] ?? "terms-of-use-19"}` },
  { label: "Product Quality & Certification", href: `/policies#${policySlugByTitle["Product Quality & Certification"] ?? "terms-of-use-18"}` },
];

export function Footer() {
  const [newsletterMessage, setNewsletterMessage] = useState("");

  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand">
        <Link className="footer-logo" href="/" aria-label="OHIRAA home"><Image src="/assets/footer/ohiraa-footer-logo.png" alt="OHIRAA — The eternal elegance" width={707} height={1015} /></Link>
        <p>Timeless Jewellery, designed to celebrate your story.<br />Crafted with love. Worn with pride.</p>
        <form className="newsletter" onSubmit={(event) => { event.preventDefault(); setNewsletterMessage("Newsletter signup is not connected yet."); }}>
          <Image src="/assets/footer/email-icon.svg" alt="" width={24} height={24} unoptimized />
          <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
          <input id="newsletter-email" type="email" required placeholder="Your email address" />
          <button type="submit">Send mail</button>
        </form>
        <p className="newsletter-note" aria-live="polite">{newsletterMessage || "Get the latest updates, exclusive offers and be the first to know about our new collections."}</p>
        <div className="social-links" aria-label="Follow OHIRAA">
          <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z" /></svg>
          </a>
          <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
          </a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M18.244 3H21l-6.56 7.5L22 21h-5.95l-4.66-6.1L6.06 21H3.3l7.02-8.03L2 3h6.1l4.21 5.57L18.244 3zm-1.04 16.2h1.65L7.02 4.7H5.25l11.954 14.5z" /></svg>
          </a>
          <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M6.5 8.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM5 19.5h3V9.8H5v9.7zm5.2-9.7H13v1.3h.1c.4-.8 1.5-1.6 3-1.6 3.2 0 3.8 2.1 3.8 4.8v5.2h-3v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4v4.7h-3V9.8h-.4z" /></svg>
          </a>
        </div>
      </div>
      <FooterColumn title="Explore" links={exploreLinks} id="explore" />
      <FooterColumn title="Customer Care" links={customerCareLinks} id="customer-care" />
      <div className="footer-column footer-contact-column">
        <h2>Contact Us</h2>
        <a href="tel:+9198725686910"><Image src="/assets/footer/phone-icon.svg" alt="" width={24} height={24} unoptimized />+91 98725686910</a>
        <a href="mailto:support@ohira.com"><Image src="/assets/footer/email-icon.svg" alt="" width={24} height={24} unoptimized />support@ohira.com</a>
        <address className="footer-address">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#551629" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21s-6-5.3-6-10.2a6 6 0 1 1 12 0C18 15.7 12 21 12 21z" />
            <circle cx="12" cy="10.5" r="2.2" />
          </svg>
          <span>4th Floor, Plot No. L-10, Gujarat Hira Bourse, Gems and Jewellery Park, Ichchhapore, Surat – 304510</span>
        </address>
      </div>
    </div>
    {SHOW_FOOTER_BOTTOM && (
      <div className="footer-bottom">
        <span>© 2026 OHIRAA. All Rights Reserved.</span>
        <div className="payment-icons" aria-label="Accepted payments: Visa, Mastercard, UPI, American Express and Apple Pay">
          <span className="payment-badge" aria-label="Visa">
            <svg viewBox="0 0 54 22" width="46" height="19" aria-hidden="true"><text x="27" y="16" textAnchor="middle" fill="#551629" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="15" letterSpacing="0.5">VISA</text></svg>
          </span>
          <span className="payment-badge" aria-label="Mastercard">
            <svg viewBox="0 0 54 30" width="46" height="26" aria-hidden="true">
              <circle cx="21" cy="11" r="8" fill="#551629" />
              <circle cx="33" cy="11" r="8" fill="#7a263e" fillOpacity="0.86" />
              <text x="27" y="27" textAnchor="middle" fill="#551629" fontFamily="Arial, sans-serif" fontWeight="600" fontSize="6.5">mastercard</text>
            </svg>
          </span>
          <span className="payment-badge" aria-label="UPI">
            <svg viewBox="0 0 54 22" width="48" height="19" aria-hidden="true">
              <text x="21" y="16" textAnchor="middle" fill="#551629" fontFamily="Arial, sans-serif" fontWeight="800" fontStyle="italic" fontSize="14">UPI</text>
              <path d="M36 6l5 5-5 5M40 6l5 5-5 5" fill="none" stroke="#806f71" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="payment-badge payment-badge-amex" aria-label="American Express">
            <svg viewBox="0 0 54 30" width="46" height="26" aria-hidden="true">
              <rect x="2" y="2" width="50" height="26" rx="3" fill="#551629" />
              <text x="27" y="13.5" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="6.8" letterSpacing="0.4">AMERICAN</text>
              <text x="27" y="22.5" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="6.8" letterSpacing="0.4">EXPRESS</text>
            </svg>
          </span>
          <span className="payment-badge payment-badge-apple" aria-label="Apple Pay">
            <svg viewBox="0 0 60 28" width="52" height="24" aria-hidden="true">
              <rect x="1" y="1" width="58" height="26" rx="4" fill="#fff" stroke="#eaded4" strokeWidth="1.2" />
              <path d="M19.8 11.4c.5-.6.8-1.4.7-2.2-.7 0-1.6.5-2.1 1.1-.4.5-.8 1.3-.7 2.1.8.1 1.6-.4 2.1-1zm.7 1.3c-1.2-.1-2.2.7-2.7.7-.6 0-1.4-.6-2.3-.6-1.2 0-2.3.7-2.9 1.8-1.3 2.2-.3 5.4.9 7.2.6.9 1.3 1.8 2.2 1.8.9 0 1.2-.6 2.3-.6 1.1 0 1.4.6 2.3.6 1 0 1.6-.9 2.2-1.8.7-1 1-2 1-2.1 0 0-1.9-.7-1.9-2.9 0-1.8 1.5-2.7 1.5-2.7-.8-1.2-2.1-1.4-2.6-1.4z" fill="#551629" transform="translate(2 -1.5) scale(0.9)" />
              <text x="37" y="18.5" textAnchor="middle" fill="#551629" fontFamily="Arial, sans-serif" fontWeight="600" fontSize="11.5">Pay</text>
            </svg>
          </span>
        </div>
      </div>
    )}
  </footer>;
}

function FooterColumn({ title, links, id }: { title: string; links: FooterLinkItem[]; id: string }) {
  const [open, setOpen] = useState(false);
  const panelId = `footer-panel-${id}`;

  return <nav className={`footer-column footer-accordion${open ? " is-open" : ""}`} aria-label={title}>
    <h2 className="footer-heading-desktop">{title}</h2>
    <button
      type="button"
      className="footer-accordion-trigger"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => setOpen((prev) => !prev)}
    >
      <span>{title}</span>
      <span className="footer-accordion-icon" aria-hidden="true">{open ? "−" : "+"}</span>
    </button>
    <div id={panelId} className="footer-links-panel">
      <div className="footer-links-inner">
        {links.map((item) => (
          <Link key={item.label} href={item.href}>
            <span aria-hidden="true">›</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  </nav>;
}
