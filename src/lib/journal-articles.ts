export interface JournalProductPick {
  name: string;
  href: string;
  image: string;
  alt: string;
}

export interface JournalSectionBlock {
  heading: string;
  body: string[];
  bullets?: { label: string; detail: string }[];
}

export interface JournalFaqItem {
  question: string;
  answer: string;
}

export interface JournalArticle {
  id: string;
  title: string;
  deck: string;
  summary: string;
  paragraphs: readonly string[];
  image: string;
  imageAlt: string;
  heroImage: string;
  heroImageAlt: string;
  heroContain?: boolean;
  intro: string[];
  firstSection: JournalSectionBlock;
  wideImage: { src: string; alt: string; contain?: boolean };
  secondSection: JournalSectionBlock;
  firstShelfTitle: string;
  firstShelf: JournalProductPick[];
  thirdSection: JournalSectionBlock;
  pairImages: [{ src: string; alt: string }, { src: string; alt: string }];
  fourthSection: JournalSectionBlock;
  secondShelfTitle: string;
  secondShelf: JournalProductPick[];
  closingImage: { src: string; alt: string };
  closingNote: { heading: string; body: string[] };
  faqs: JournalFaqItem[];
}

const signatureRings: JournalProductPick[] = [
  {
    name: "Eternal Solis Ring",
    href: "/products/eternal-solis-ring",
    image: "/assets/megamenu/rings-solitaire.jpg",
    alt: "Eternal Solis Ring in 18K gold",
  },
  {
    name: "Celeste Diamond Eternity Band",
    href: "/products/eternal-solis-ring?item=celeste-diamond-eternity-band",
    image: "/assets/megamenu/rings-eternity.jpg",
    alt: "Celeste Diamond Eternity Band",
  },
  {
    name: "Emerald Ribbed Statement Ring",
    href: "/products/eternal-solis-ring?item=emerald-ribbed-statement-ring",
    image: "/assets/megamenu/rings-fashion.jpg",
    alt: "Emerald Ribbed Statement Ring",
  },
  {
    name: "Toi Et Moi Duo Ring",
    href: "/products/eternal-solis-ring?item=toi-et-moi-duo-ring",
    image: "/assets/megamenu/rings-toi-et-moi.jpg",
    alt: "Toi Et Moi Duo Ring",
  },
];

const signatureEarrings: JournalProductPick[] = [
  {
    name: "Diamond Floral Stud Earrings",
    href: "/collections/earrings",
    image: "/assets/megamenu/earrings-stud.jpg",
    alt: "Diamond Floral Stud Earrings",
  },
  {
    name: "Gold Huggie Hoop Earrings",
    href: "/collections/earrings",
    image: "/assets/megamenu/earrings-hoops.jpg",
    alt: "Gold Huggie Hoop Earrings",
  },
  {
    name: "Teardrop Drop Earrings",
    href: "/collections/earrings",
    image: "/assets/megamenu/earrings-drop.jpg",
    alt: "Teardrop Drop Earrings",
  },
  {
    name: "Knot Statement Earrings",
    href: "/collections/earrings",
    image: "/assets/megamenu/earrings-cocktail.jpg",
    alt: "Knot Statement Earrings",
  },
];

export const journalArticles: readonly JournalArticle[] = [
  {
    id: "journey-beyond-brilliance",
    title: "The Journey Beyond Brilliance",
    deck: "From sourcing and precision manufacturing to cutting, polishing and fine-jewellery creation.",
    summary: "A diamond’s brilliance is shaped at every stage—from thoughtful sourcing and precision cutting to a setting made for comfortable, lasting wear. OHIRAA brings more than 19 years of experience across 12+ diamond shapes to this journey.",
    paragraphs: [
      "With more than 19 years of industry experience, OHIRAA’s knowledge follows the diamond through sourcing and precision manufacturing, then cutting, polishing and fine-jewellery creation.",
      "This knowledge spans 12+ distinctive diamond shapes. Each cut brings a different character to the light and a distinct starting point for design.",
    ],
    image: "/assets/collections/customized-stud-earrings-diamond-shape-options.png",
    imageAlt: "A study of distinct diamond shapes",
    heroImage: "/assets/about/Luxury Rings and Timeless Elegance.png",
    heroImageAlt: "18K gold and diamond rings showcasing precision cut and setting",
    intro: [
      "With more than 19 years of industry experience, OHIRAA’s craft begins long before a finished piece rests in a velvet box. Every diamond carries the precision of every hand, every calibration, and every thoughtful decision that shaped its final fire.",
      "From responsible sourcing and rough evaluation to cutting, polishing, and fine-jewellery creation, each stage honours proportion, light return, and enduring wearability. Rather than treating brilliance as an accident of nature, we approach it as a quiet collaboration between geology and disciplined artistry—where millimetres decide how a stone greets the morning sun or catches candlelight across an evening room.",
    ],
    firstSection: {
      heading: "Three Stages of the Diamond Journey",
      body: [
        "Understanding a fine diamond means following its transformation step by step rather than treating the final setting as the whole story. Each decision made early in the process—from crystal orientation to facet angle—ripples through the way a finished ring, pendant, or earring lives on the body years later.",
      ],
      bullets: [
        {
          label: "Sourcing",
          detail: "Experience that begins with examining a diamond’s origin, crystal clarity, fluorescence, and natural character well before the first planning line is marked on the rough stone.",
        },
        {
          label: "Cut & Polish",
          detail: "Expertise spanning more than twelve distinctive diamond shapes, where facet symmetry, table proportion, and pavilion depth determine how crisply each stone gathers and returns light.",
        },
        {
          label: "Fine Jewellery",
          detail: "Precision manufacturing and hand-setting brought together so every claw prong, gallery bridge, and interior band curve feels effortlessly balanced during daily wear.",
        },
      ],
    },
    wideImage: {
      src: "/assets/collections/customized-stud-earrings-diamond-shape-options.png",
      alt: "Study of twelve distinctive diamond shapes from OHIRAA",
      contain: true,
    },
    secondSection: {
      heading: "Twelve Shapes, Distinct Light",
      body: [
        "Each diamond silhouette brings a different temperament to fine jewellery. Classic round brilliants deliver crisp, balanced fire from almost every viewing angle, while elongated emerald, oval, and marquise cuts introduce an architectural grace that naturally lengthens the finger or softens the line of the jaw.",
        "Step-cut stones such as emerald and Asscher reward quiet inspection with broad, mirror-like flashes of light—often called the hall-of-mirrors effect—where clarity and clean facet junctions matter deeply. Brilliant fancy cuts like pear and cushion soften that geometry, pairing generous sparkle with a softer, romantic outline that feels effortless across generations.",
        "By working directly across more than twelve shapes, OHIRAA builds every mounting around the exact proportions of the chosen stone rather than forcing individual diamonds into uniform, mass-produced templates. The result is jewellery whose silhouette looks intentional from both above and in profile.",
      ],
    },
    firstShelfTitle: "Rings Shaped Around the Cut",
    firstShelf: signatureRings,
    thirdSection: {
      heading: "Setting Proportion & Everyday Balance",
      body: [
        "True luxury lives in the details you notice after hours of wear: a low-profile basket that sits comfortably beside neighbouring fingers, softly rounded interior edges that glide effortlessly over the knuckle, and balanced prong geometry that protects the girdle without obscuring the crown or stealing light from the pavilion.",
        "Weight distribution matters just as much as carat weight. A thoughtfully proportioned shank keeps a solitaire facing upright throughout the day, while refined open galleries allow both ambient light and simple warm-water cleaning to reach underneath the diamond so its natural lustre stays crisp between visits.",
        "Every OHIRAA piece is finished in 18K gold with conflict-free diamonds selected for quiet harmony between metal tone and stone character, balancing sculptural presence with the ease required for everyday rituals.",
      ],
    },
    pairImages: [
      {
        src: "/assets/lookbook/collection/image-1.png",
        alt: "OHIRAA Bloom fine diamond jewellery styled in natural light",
      },
      {
        src: "/assets/lookbook/collection/image-2.png",
        alt: "Delicate everyday fine jewellery from OHIRAA",
      },
    ],
    fourthSection: {
      heading: "From Studio Sketch to Signature Piece",
      body: [
        "Before a single casting leaves the workbench, every piece moves through quiet rounds of proportion study—balancing stone height, band taper, clasp tension, and how light travels across polished versus brushed gold surfaces. Even a delicate pair of diamond studs is evaluated for post placement and backing balance so the earrings rest flush and composed on the ear.",
        "Whether worn as a solitaire ring marking a personal milestone or layered quietly beside heirloom gold accumulated over years, considered craftsmanship ensures each silhouette stays unmistakably relevant well beyond a single season or passing trend.",
      ],
    },
    secondShelfTitle: "Earrings Set for Light",
    secondShelf: signatureEarrings,
    closingImage: {
      src: "/assets/appointment/appointment-feature.png",
      alt: "Model wearing OHIRAA diamond and emerald fine jewellery",
    },
    closingNote: {
      heading: "Caring for Your Diamond Jewellery",
      body: [
        "Diamonds are famously enduring, yet everyday lotions, fragrance, and dust gradually coat their lower facets and soften light return. Store each piece separately in a soft pouch to protect neighbouring gold surfaces from micro-scratches, and gently wipe your jewellery with a lint-free cloth after wearing.",
        "For deeper home refreshes, lukewarm water paired with a soft brush restores crisp brilliance beneath the gallery in minutes. When pieces are worn daily, an occasional professional check helps ensure prongs, clasps, and settings remain secure for decades to come.",
      ],
    },
    faqs: [
      {
        question: "How many diamond shapes does OHIRAA work with?",
        answer: "With over 19 years of diamond expertise, OHIRAA’s knowledge spans 12+ distinctive diamond shapes, each cut and set to highlight its natural light.",
      },
      {
        question: "Can I book a private appointment for a custom shape or setting?",
        answer: "Yes. You can book a private consultation through our Appointments page for custom design guidance or a personal viewing.",
      },
      {
        question: "How should I care for my diamond jewellery between wears?",
        answer: "Store each piece in its own soft pouch away from harsh chemicals and gently wipe it with a soft lint-free cloth after wearing.",
      },
    ],
  },
  {
    id: "vision-beyond-boundaries",
    title: "Vision Beyond Boundaries",
    deck: "An international outlook shaped by meaningful partnerships and evolving design perspectives.",
    summary: "OHIRAA’s perspective draws on partnerships across more than eight markets. That exchange informs versatile silhouettes, considered proportions, and fine jewellery designed to move easily from everyday wear to special occasions.",
    paragraphs: [
      "OHIRAA’s vision reaches across more than eight markets. Meaningful partnerships and evolving design perspectives continue to shape the way we see fine jewellery.",
      "Meaningful partnerships, evolving design perspectives and exceptional craftsmanship shape that international outlook.",
    ],
    image: "/assets/products/image05-smiling-jewellery-model.png",
    imageAlt: "A model wearing fine jewellery",
    heroImage: "/assets/products/image05-smiling-jewellery-model.png",
    heroImageAlt: "Portrait of a woman wearing OHIRAA fine gold and diamond jewellery",
    intro: [
      "OHIRAA’s vision reaches across more than eight international markets. Along the way, meaningful partnerships and evolving design perspectives have continually shaped how we imagine modern fine jewellery.",
      "Rather than treating heritage and contemporary life as opposites, our design language brings timeless diamond craftsmanship into silhouettes made to be lived in every day.",
    ],
    firstSection: {
      heading: "What Shapes an International Perspective",
      body: [
        "Dialogue across ateliers, gemologists, and collectors informs every detail—from subtle metal tones to how pieces layer effortlessly from morning to evening.",
      ],
      bullets: [
        {
          label: "Global Craft Dialogue",
          detail: "Insights gathered across 8+ markets inform proportions, comfort, and versatile styling.",
        },
        {
          label: "Meaningful Partnerships",
          detail: "Long-standing collaborations built on transparency, trust, and shared standards of quality.",
        },
        {
          label: "Modern Wearability",
          detail: "Refined silhouettes designed to transition smoothly between milestone celebrations and everyday rituals.",
        },
      ],
    },
    wideImage: {
      src: "/assets/lookbook/collection/image-3.png",
      alt: "OHIRAA Amore collection editorial photograph",
    },
    secondSection: {
      heading: "Quiet Luxury Across Every Silhouette",
      body: [
        "From sculptural gold hoops to delicate solitaire bands, contemporary collectors look for pieces that feel personal without shouting. Warm 18K gold tones paired with crisp diamond accents create an understated confidence.",
      ],
    },
    firstShelfTitle: "Pieces Made to Layer",
    firstShelf: signatureEarrings,
    thirdSection: {
      heading: "Designed for Movement & Light",
      body: [
        "Every drop earring, huggie hoop, and eternity band is balanced so it catches ambient light naturally—whether paired with tailored workwear or formal evening drape.",
      ],
    },
    pairImages: [
      {
        src: "/assets/products/image03-gold-ring-and-hoop-portrait.png",
        alt: "Model wearing sculptural gold hoop earrings and diamond ring",
      },
      {
        src: "/assets/lookbook/bloom/image-1.png",
        alt: "OHIRAA Bloom diamond jewellery editorial study",
      },
    ],
    fourthSection: {
      heading: "Personal Guidance, Wherever You Begin",
      body: [
        "Whether you are selecting your first solitaire or building a considered capsule of everyday gold and diamonds, our concierge team offers tailored guidance by appointment.",
      ],
    },
    secondShelfTitle: "Signature Rings",
    secondShelf: signatureRings,
    closingImage: {
      src: "/assets/collections/earrings-hero-poster.jpg",
      alt: "18K gold hoops and diamond stud earrings resting on deep burgundy velvet",
    },
    closingNote: {
      heading: "Complete Transparency in Every Detail",
      body: [
        "Certified brilliance, lifetime value assurance, and complimentary insured delivery ensure every milestone purchase is backed by enduring clarity.",
      ],
    },
    faqs: [
      {
        question: "How many markets does OHIRAA’s international perspective draw from?",
        answer: "OHIRAA’s outlook spans more than eight markets, shaped by long-term partnerships and evolving design perspectives.",
      },
      {
        question: "Are OHIRAA pieces designed for everyday wear?",
        answer: "Yes. Our rings, earrings, necklaces, and bracelets are balanced for comfort so fine jewellery becomes part of daily life.",
      },
      {
        question: "Can I get styling advice before choosing a piece?",
        answer: "You can connect with our specialists through the Appointment booking page for personalised guidance.",
      },
    ],
  },
  {
    id: "driven-by-purpose",
    title: "Driven By Purpose",
    deck: "Distinctive design, exceptional craftsmanship and a commitment to innovation.",
    summary: "OHIRAA pairs distinctive design with careful craftsmanship and transparent product details. Each piece is made to feel personal, wear beautifully over time, and carry support that extends beyond the purchase.",
    paragraphs: [
      "Our mission is to redefine modern fine jewellery through exceptional craftsmanship, distinctive designs and an unwavering commitment to innovation.",
      "We aim to create meaningful jewellery that reflects personal expression, enduring beauty and contemporary elegance.",
    ],
    image: "/assets/categories/rings-poster.png",
    imageAlt: "A pair of gold rings set with diamonds",
    heroImage: "/assets/categories/rings-poster.png",
    heroImageAlt: "Pair of polished 18K gold and diamond rings",
    intro: [
      "Our mission is to redefine modern fine jewellery through exceptional craftsmanship, distinctive designs, and an unwavering commitment to innovation.",
      "We believe fine jewellery should feel deeply personal—reflecting individual expression, enduring beauty, and contemporary elegance long after the occasion has passed.",
    ],
    firstSection: {
      heading: "The Principles Behind Every Piece",
      body: [
        "Purpose at OHIRAA is measured in how honestly a piece is made and how confidently it can be worn for decades.",
      ],
      bullets: [
        {
          label: "Certified Brilliance",
          detail: "Authenticity and precision grading in every conflict-free diamond.",
        },
        {
          label: "Complete Transparency",
          detail: "Honesty across metal purity, stone weight, and pricing breakdowns.",
        },
        {
          label: "Lifetime Value Assurance",
          detail: "Thoughtful lifetime exchange and buyback support designed for lasting peace of mind.",
        },
      ],
    },
    wideImage: {
      src: "/assets/collections/rings-hero-poster.jpg",
      alt: "OHIRAA 18K gold solitaire, eternity, and emerald-cut rings on burgundy velvet",
    },
    secondSection: {
      heading: "Jewellery as Personal Expression",
      body: [
        "A ring or pendant rarely marks just one moment—it accompanies daily milestones, quiet achievements, and heirlooms passed forward. Designing with restraint ensures the piece remains unmistakably yours.",
      ],
    },
    firstShelfTitle: "Enduring Ring Silhouettes",
    firstShelf: signatureRings,
    thirdSection: {
      heading: "Craftsmanship Without Compromise",
      body: [
        "From clean architectural lines to soft floral clusters, every surface is polished by hand so gold and diamond facets work in quiet harmony.",
      ],
    },
    pairImages: [
      {
        src: "/assets/categories/earrings-poster.png",
        alt: "Pair of sculptural gold hoop earrings",
      },
      {
        src: "/assets/categories/necklaces-poster.png",
        alt: "Gold necklace with a diamond star pendant",
      },
    ],
    fourthSection: {
      heading: "Looking Ahead with Timeless Elegance",
      body: [
        "Trends move quickly, while thoughtful proportion endures. By uniting 19+ years of diamond heritage with modern clarity, OHIRAA builds pieces meant to stay forever yours.",
      ],
    },
    secondShelfTitle: "Timeless Earrings",
    secondShelf: signatureEarrings,
    closingImage: {
      src: "/assets/founder/warm-corporate-team-portrait1.png",
      alt: "OHIRAA leadership and atelier philosophy",
    },
    closingNote: {
      heading: "A Legacy of Trust",
      body: [
        "Every OHIRAA creation is backed by certified brilliance, complimentary delivery, a 7-day return policy, and lifetime value assurance.",
      ],
    },
    faqs: [
      {
        question: "What defines OHIRAA’s commitment to transparency?",
        answer: "We share clear details on metal purity, diamond weight, craftsmanship, and value so you can choose with complete confidence.",
      },
      {
        question: "Does OHIRAA offer returns or lifetime exchange?",
        answer: "Yes. OHIRAA provides a 7-day return policy along with lifetime exchange and buyback assurance—see our Policies page for full terms.",
      },
      {
        question: "Where can I explore OHIRAA’s full ring and earring collections?",
        answer: "Browse our curated Rings and Earrings collections online or visit our Look Book for seasonal editorial stories.",
      },
    ],
  },
];

export function getJournalArticle(slug: string): JournalArticle | undefined {
  return journalArticles.find((article) => article.id === slug);
}
