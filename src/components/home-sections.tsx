import Image from "next/image";
import Link from "next/link";
import { AnimatedHouseStats, CollectionReveal, FeaturedCarousel, HomeInteractions } from "@/components/home-interactions";
import { JournalCard } from "@/components/journal-card";
import { JournalSlider } from "@/components/journal-slider";
import { journalArticles } from "@/lib/journal-articles";
// @ts-expect-error React Bits component is kept in its supplied JavaScript form.
import CircularGallery from "./circular-gallery.jsx";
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
  ["Lab-Grown Diamonds", "Quality & specifications disclosed"],
  ["Made to Order", "Tailored to agreed specifications"],
  ["Transparent Policies", "Clear order & return terms"],
  ["Complete Transparency", "Honesty in every detail"],
  ["Timeless Luxury", "Elegance beyond trends"],
  ["Delivery & Shipping", "Confirmed prior to every order"],
];
const benefitIcons = ["certified-brilliance", "lifetime-value-assurance", "effortless-returns", "complete-transparency", "timeless-luxury", "complimentary-delivery"];
const reviews = [
  ["Hinal Bhargava", "“My husband surprised me with a stunning ring from Ohiraa Jewellery. The detail is exquisite and the service was exceptional. I couldn’t be happier!”", "/assets/testimonials/hinal-bhargava-portrait.png"],
  ["Palak Mahesan", "“I decided to customize a stunning necklace at Ohiraa, and the entire experience was seamless. The craftsmanship is outstanding, and the final piece exceeded my expectations!”", "/assets/testimonials/palak-mahesan-portrait.png"],
  ["Dhwani Parmar", "“I am very passionate about jewellery, and Ohiraa’s designs are truly unique. The team provided excellent guidance, and I’m in love with my purchase!”", "/assets/testimonials/dhwani-parmar-portrait.png"],
  ["Srishti Arya", "“The elegance of Ohiraa is unmatched. It’s always been my first choice for fine jewellery, and their service never disappoints. Highly recommend!”", "/assets/testimonials/srishti-arya-portrait.png"],
];
const faqs = [
  ["What is OHIRAA?", "OHIRAA is a diamond jewellery brand built on over 19 years of industry experience. We bring diamond manufacturing, sourcing and craftsmanship together to create thoughtfully made lab-grown diamond jewellery, balancing timeless elegance with contemporary design."],
  ["What are lab-grown diamonds?", "Lab-grown diamonds are real diamonds created in controlled laboratory environments using HPHT or CVD technology. They have the same essential chemical composition, crystal structure and physical, optical and chemical properties as natural diamonds; their origin is the main difference. Like natural diamonds, they are evaluated using the 4Cs. Grading and certification can vary by stone."],
  ["What should I know about OHIRAA diamonds and jewellery?", "Each design may have different diamond and jewellery specifications, including shape, carat weight, colour, clarity, cut, metal type and weight. Where applicable, grading reports or certification documents are provided; availability varies by piece. Minor variations in weight, dimensions and finish may occur through craftsmanship, and images can vary slightly with lighting and screen settings. Contact us for details before purchase."],
  ["Do you offer customised and made-to-order jewellery?", "Yes. Customisation and made-to-order services are available subject to design feasibility and material availability. We review each request individually and share the design, specifications, price and estimated production timeline for approval before confirming the order. Advance payment or a deposit may be required. Once production begins, changes or cancellations may not be possible; modifications can add cost or time."],
  ["How can I place an order and make a payment?", "Choose a design and confirm its specifications with our team through the website, WhatsApp or email. After the design, final price and estimated production or delivery timeline are agreed, we will share the order details and payment instructions. The order is confirmed once the required payment or advance is received. For made-to-order pieces, production follows the agreed terms."],
  ["Do you offer domestic and international shipping?", "Shipping availability depends on the destination and courier coverage. Once a confirmed order is ready to dispatch, we will share the estimated delivery timeline and shipping details; tracking is shared where available. Timing can vary with destination, production, customs and courier delays. International customers may be responsible for customs duties, import taxes and local charges unless we communicate otherwise."],
  ["What is your return, refund and exchange policy?", "Returns, refunds and exchanges depend on OHIRAA’s applicable policy and the jewellery piece’s eligibility. Customised or made-to-order items may have specific conditions. If an item arrives damaged, defective or different from the confirmed order, contact our team within the specified reporting period with photos and order details. We will review the request and explain the available resolution under the applicable policy."],
  ["What should I know about certification, quality and warranty?", "Product specifications such as carat weight, colour, clarity and cut are disclosed where possible based on the specification and certification documentation. Availability and type of certification or grading report depend on the diamond, product specification and applicable requirement. OHIRAA does not claim a product is independently certified without the corresponding certificate."],
  ["How should I care for and maintain my OHIRAA jewellery?", "Avoid water, perfume, lotions, cosmetics and household chemicals; remove jewellery before swimming, bathing or exercise. Store each piece separately in a soft pouch or jewellery box, handle diamonds carefully, and clean gently with a soft lint-free cloth. Avoid harsh cleaners, abrasives, extreme temperatures and prolonged direct sunlight. Regular professional inspection and cleaning can help maintain the stones, settings and metal."],
];

function DesignImage({ src, alt, className = "", sizes = "(max-width: 640px) 100vw, 50vw", priority = false, fit = "cover" }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean; fit?: "cover" | "contain" }) {
  return <div className={`asset-slot ${className}`}><Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`asset-image object-${fit}`} /></div>;
}

const trustHighlights = [
  "Lab-Grown Diamond Jewellery",
  "Custom & Made-to-Order",
  "International Shipping Available",
  "Transparent Terms & Pricing",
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
  return <CollectionReveal><section className="collections-grid" aria-label="Featured jewellery collections">
    <Link href="/best-selling-jewelry" className="collection-tile"><DesignImage alt="Best selling jewellery" src="/assets/collections/best-selling-jewelry-image.png" /><span className="tile-caption">BEST SELLING JEWELRY</span><span className="tile-button">Shop Now</span></Link>
    <Link href="/antique-old-cut-jewelry" className="collection-tile discount-tile"><DesignImage alt="Up to 30% off — timeless elegance, greater value" src="/assets/collections/special-offers-model-banner.jpg" /><span className="tile-caption">SPECIAL OFFERS</span><span className="tile-button">Shop Now</span></Link>
  </section></CollectionReveal>;
}

export function CollectionsBottomSection() {
  return <CollectionReveal><section className="collections-grid collections-grid-bottom" aria-label="Signature diamond collections">
    <Link href="/earrings/stud-earrings" className="collection-tile light-tile"><DesignImage alt="Customized stud earrings" src="/assets/collections/customized-stud-earrings-diamond-shape-options.png" fit="contain" /><span className="tile-caption">CUSTOMIZED STUD EARRINGS</span></Link>
    <Link href="/earrings/stud-earrings" className="collection-tile dark-blue-tile"><DesignImage alt="Jewellery display with blue stud earrings tray" src="/assets/collections/jewelry-display-blue-ring-tray.png" /><span className="tile-caption">FIND THE PERFECT STUD</span><span className="tile-button">Shop Now</span></Link>
  </section></CollectionReveal>;
}

const galleryItems = [
  { image: "/assets/lookbook/collection/image-1.png", text: "BLOOM", description: "Where every petal tells a story.", alt: "OHIRAA Bloom fine jewellery campaign" },
  { image: "/assets/lookbook/collection/image-3.png", text: "AMORE", description: "Where every jewel holds a little love.", alt: "OHIRAA Amore fine jewellery campaign" },
  { image: "/assets/lookbook/collection/image-2.png", text: "GRACE", description: "Where timeless beauty meets effortless elegance.", alt: "OHIRAA Grace fine jewellery campaign" },
];

export function CircularGallerySection() {
  return <section className="circular-gallery-section" aria-labelledby="circular-gallery-title">
    <div className="circular-gallery-heading">
      <p className="eyebrow">THE OHIRAA EDIT</p>
      <h2 id="circular-gallery-title">Explore Our Collections</h2>
    </div>
    <div className="circular-gallery-stage">
      <CircularGallery items={galleryItems} bend={2.6} textColor="#fff8ed" borderRadius={0.04} scrollEase={0.06} itemSize={0.9} autoScroll={0.08} />
    </div>
  </section>;
}

export function AppointmentSection() {
  return <CollectionReveal><section className="appointment">
    <DesignImage alt="Model wearing diamond and emerald jewellery" src="/assets/appointment/appointment-feature.png" className="appointment-image" sizes="(max-width: 640px) 100vw, 50vw" />
    <div className="appointment-copy"><h2>Book an Appointment</h2><p>Whether for a private shopping experience, custom design, or expert advice, we’re here to assist you.</p><Link className="appointment-button" href="/contact?topic=appointment">Book an Appointment <span aria-hidden="true">→</span></Link></div>
  </section></CollectionReveal>;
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
    <JournalSlider className={journalStyles.grid} ariaLabel="Journal articles">
      {journalArticles.map((article) => (
        <JournalCard article={article} headingLevel="h3" key={article.id} />
      ))}
    </JournalSlider>
    <div className={journalStyles.mobileSeeMore}>
      <Link className={journalStyles.mobileSeeMoreLink} href="/journal">
        See More
      </Link>
    </div>
  </section>;
}
