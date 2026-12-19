import Image from "next/image";
import Link from "next/link";
import { AnimatedHouseStats, FeaturedCarousel, HomeInteractions } from "@/components/home-interactions";
import { JournalCard } from "@/components/journal-card";
import { journalArticles } from "@/lib/journal-articles";
import categoryStyles from "./category-section.module.css";
import journalStyles from "./journal-section.module.css";
import lookbookStyles from "./lookbook-showcase.module.css";

const categories = [
  { name: "Rings", image: "rings-poster.png", alt: "Pair of polished gold and diamond rings" },
  { name: "Earrings", image: "earrings-poster.png", alt: "Pair of sculptural gold hoop earrings" },
  { name: "Necklaces", image: "necklaces-poster.png", alt: "Gold necklace with a star pendant" },
  { name: "Bracelets", image: "bracelets-poster.png", alt: "Gold chain bracelet with an infinity detail" },
  { name: "For Him", image: "for-him-poster.png", alt: "Men’s gold link bracelet with black accents" },
];
const benefits = [
  ["Certified Brilliance", "Authenticity in every diamond"],
  ["Lifetime Value Assurance", "Lifetime exchange & buyback"],
  ["Effortless Returns", "7-day return policy"],
  ["Complete Transparency", "Honesty in every detail"],
  ["Timeless Luxury", "Elegance beyond trends"],
  ["Complimentary Delivery", "Delivered with care"],
];
const benefitIcons = ["certified-brilliance", "lifetime-value-assurance", "effortless-returns", "complete-transparency", "timeless-luxury", "complimentary-delivery"];
const reviews = [
  ["Hinal Bhargava", "“My husband surprised me with a stunning ring from Ohiraa Jewellery. The detail is exquisite and the service was exceptional. I couldn’t be happier!”", "/assets/testimonials/hinal-bhargava-portrait.png"],
  ["Palak Mahesan", "“I decided to customize a stunning necklace at Ohiraa, and the entire experience was seamless. The craftsmanship is outstanding, and the final piece exceeded my expectations!”", "/assets/testimonials/palak-mahesan-portrait.png"],
  ["Dhwani Parmar", "“I am very passionate about jewellery, and Ohiraa’s designs are truly unique. The team provided excellent guidance, and I’m in love with my purchase!”", "/assets/testimonials/dhwani-parmar-portrait.png"],
  ["Srishti Arya", "“The elegance of Ohiraa is unmatched. It’s always been my first choice for fine jewellery, and their service never disappoints. Highly recommend!”", "/assets/testimonials/srishti-arya-portrait.png"],
];
const faqs = [
  ["How can I place an order?", "Explore the collection, choose your preferred piece and select any available size or finish. Add it to your bag, then follow checkout to enter your delivery and payment details. Review your order before confirming."],
  ["How long will my order take to arrive?", "Delivery timing depends on your chosen piece and destination. Please check the estimated delivery details at checkout, or contact our team for guidance before placing your order."],
  ["Can I return or exchange my jewellery?", "Please review our Return Policy and Lifetime Exchange information for eligibility and terms. If you need help with a specific piece, contact our team with your order details before arranging a return."],
  ["How should I care for my jewellery?", "Store each piece separately in a soft pouch and avoid contact with perfume, lotions and harsh chemicals. Gently wipe your jewellery with a soft cloth after wearing; ask our team for care advice for your particular piece."],
];

function DesignImage({ src, alt, className = "", sizes = "(max-width: 640px) 100vw, 50vw", priority = false, fit = "cover" }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean; fit?: "cover" | "contain" }) {
  return <div className={`asset-slot ${className}`}><Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`asset-image object-${fit}`} /></div>;
}

const trustHighlights = [
  "Ethically Sourced Materials",
  "Certified Fine Jewelry",
  "Free Worldwide Shipping",
  "Easy Returns & Lifetime Care",
];

export function TrustStripSection() {
  return <section className="trust-strip" aria-label="OHIRAA assurances">
    <ul className="trust-strip-list">
      {trustHighlights.map((item) => <li className="trust-strip-item" key={item}>{item}</li>)}
    </ul>
  </section>;
}

export function CategorySection() {
  return <section className={categoryStyles.section} id="categories" aria-labelledby="shop-by-category-title">
    <h2 id="shop-by-category-title" className={categoryStyles.heading}>Shop by Category</h2>
    <div className={categoryStyles.grid}>
      {categories.map(({ name, image, alt }) => (
        <Link
          href={`/${name.toLowerCase().replaceAll(" ", "-")}`}
          className={categoryStyles.card}
          key={name}
        >
          <Image
            src={`/assets/categories/${image}`}
            alt={alt}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1180px) 32vw, 370px"
            className={categoryStyles.image}
          />
          <span className={categoryStyles.scrim} aria-hidden="true" />
          <span className={categoryStyles.overlay}>
            <span className={categoryStyles.title}>{name}</span>
            <span className={categoryStyles.arrow} aria-hidden="true">→</span>
          </span>
        </Link>
      ))}
    </div>
  </section>;
}

export function FeaturedSection() {
  return <section className={lookbookStyles.section} aria-labelledby="featured-title">
    <h2 id="featured-title" className={lookbookStyles.heading}>THE LOOK BOOK COLLECTIONS</h2>
    <FeaturedCarousel />
  </section>;
}

const houseFacts = [
  { value: 19, suffix: "+", label: "Years in Diamonds" },
  { value: 12, suffix: "+", label: "Signature Cuts" },
  { value: 8, suffix: "+", label: "Global Markets" },
];

export function FounderSection() {
  return <section className="founder" aria-labelledby="founder-about-title">
    <DesignImage alt="OHIRAA founders" src="/assets/founder/warm-corporate-team-portrait1.png" className="founder-image" sizes="(max-width: 640px) 100vw, 48vw" />
    <div className="founder-copy">
      <div className="founder-kicker">
        <span>Our Story</span>
        <span className="founder-kicker-line" aria-hidden="true" />
      </div>
      <h2 id="founder-about-title">About Us</h2>
      <span className="founder-rule" aria-hidden="true" />
      <p className="founder-lead">Beyond the allure of every diamond lies a narrative of expertise, vision and purpose.</p>
      <p className="founder-body">At OHIRAA, these enduring principles define our identity, shape our philosophy and inspire us to explore possibilities beyond the ordinary.</p>
      <AnimatedHouseStats items={houseFacts} />
      <Link className="appointment-button founder-button" href="/about-us">
        Discover Our Story <span className="founder-button-arrow" aria-hidden="true">→</span>
      </Link>
    </div>
  </section>;
}

export function BenefitsSection() {
  return <section className="benefits">
    <Image src="/assets/benefits/section-brand-benefits.png" alt="" fill sizes="100vw" className="benefits-bg" />
    <p className="eyebrow">A Legacy of Trust</p>
    <p className="brand-wordmark">OHIRAA</p>
    <p className="benefit-intro">At OHIRAA, every creation reflects our dedication to exceptional craftsmanship, trusted quality and timeless elegance, making every moment truly extraordinary.</p>
    <div className="benefit-grid">{benefits.map(([title, description], index) => <article key={title}><span className="benefit-icon-frame"><Image src={`/assets/benefits/${benefitIcons[index]}.svg`} alt="" width={50} height={50} unoptimized className="benefit-icon" /></span><h3>{title}</h3><p>{description}</p></article>)}</div>
  </section>;
}

export function CollectionsTopSection() {
  return <section className="collections-grid" aria-label="Featured jewellery collections">
    <Link href="/best-selling-jewelry" className="collection-tile"><DesignImage alt="Best selling jewellery" src="/assets/collections/best-selling-jewelry-image.png" /><span className="tile-caption">BEST SELLING JEWELRY</span><span className="tile-button">Shop Now</span></Link>
    <Link href="/antique-old-cut-jewelry" className="collection-tile"><DesignImage alt="Antique old cut jewellery" src="/assets/collections/antique-old-cut-jewelry-image.png" /><span className="tile-caption">ANTIQUE OLD CUT JEWELRY</span><span className="tile-button">Shop Now</span></Link>
  </section>;
}

export function CollectionsBottomSection() {
  return <section className="collections-grid collections-grid-bottom" aria-label="Signature diamond collections">
    <Link href="/customized-stud-earrings" className="collection-tile light-tile"><DesignImage alt="Customized stud earrings" src="/assets/collections/customized-stud-earrings-diamond-shape-options.png" fit="contain" /><span className="tile-caption">CUSTOMIZED STUD EARRINGS</span><span className="tile-subcaption">FIND YOUR PERFECT PAIR</span></Link>
    <Link href="/jewellery-display" className="collection-tile dark-blue-tile"><DesignImage alt="Jewellery display with blue ring tray" src="/assets/collections/jewelry-display-blue-ring-tray.png" /></Link>
  </section>;
}

export function AppointmentSection() {
  return <section className="appointment">
    <DesignImage alt="Model wearing diamond and emerald jewellery" src="/assets/appointment/appointment-feature.png" className="appointment-image" sizes="(max-width: 640px) 100vw, 50vw" />
    <div className="appointment-copy"><h2>Book an Appointment</h2><p>Whether for a private shopping experience, custom design, or expert advice, we’re here to assist you.</p><Link className="appointment-button" href="/contact?topic=appointment">Book an Appointment <span aria-hidden="true">→</span></Link></div>
  </section>;
}

export function TestimonialsSection() {
  return <section className="testimonials section-pad">
    <div className="ornament-heading"><span>◇</span><h2>User Testimonials</h2></div>
    <div className="reviews">{reviews.map(([name, review, portrait]) => <article className="review-card" key={name}><Image src="/assets/testimonials/five-gold-stars.svg" alt="5 out of 5 stars" width={130} height={37} unoptimized className="review-stars" /><p className="review-copy">{review}</p><div className="review-author"><Image src={portrait} alt="" width={54} height={54} className="review-portrait" /><span>{name}</span></div></article>)}</div>
  </section>;
}

export function FAQSection() {
  return <section className="faq-section" id="faq"><h2>Frequently Asked Questions</h2><HomeInteractions items={faqs.map(([question]) => question)} answers={faqs.map(([, answer]) => answer)} /></section>;
}

export function JournalSection() {
  return <section className={journalStyles.section} aria-labelledby="home-journal-title">
    <div className={journalStyles.header}>
      <span className={journalStyles.headerSpacer} aria-hidden="true" />
      <h2 id="home-journal-title" className={journalStyles.heading}>THE OHIRAA JOURNAL</h2>
      <Link className={`appointment-button ${journalStyles.seeMore}`} href="/journal">
        See More <span aria-hidden="true">→</span>
      </Link>
    </div>
    <div className={journalStyles.grid}>
      {journalArticles.map((article) => (
        <JournalCard article={article} headingLevel="h3" key={article.id} />
      ))}
    </div>
  </section>;
}
